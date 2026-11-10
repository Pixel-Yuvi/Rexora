# Rexora OAuth 2.0 Security Architecture & Token Protection Standard

## 1. Threat Model & Security Objectives

Social media platforms grant high-privilege access tokens capable of publishing content, reading private business metrics, and managing brand identities. Compromise of an access token would allow attackers to post unauthorized content or hijack brand channels.

Rexora enforces a zero-trust cryptographic model designed to satisfy SOC 2 Type II and OWASP Top 10 standards:
1. **Confidentiality:** Plaintext tokens never appear in log files, database dumps, monitoring dashboards, or network traces.
2. **Authenticity & Integrity:** Cryptographic authentication tags prevent ciphertext tampering or bit-flipping attacks.
3. **Anti-CSRF & Injection Defense:** Authorization requests are bound to cryptographically signed nonces and PKCE code challenges.
4. **Proactive Lifecycle Maintenance:** Tokens are refreshed automatically 48 hours prior to expiration, eliminating unexpected publishing disruptions.

---

## 2. AES-256-GCM Authenticated Token Encryption

All access tokens, refresh tokens, and client secrets are encrypted at rest using **AES-256-GCM (Galois/Counter Mode)**, which provides authenticated encryption with associated data (AEAD).

### Encryption Wire Format: `v1:iv:authTag:ciphertext`

```
┌─────────┬───┬────────────────────────┬───┬────────────────────────┬───┬────────────────────────┐
│ Version │ : │       IV (Nonce)       │ : │   Auth Tag (128-bit)   │ : │       Ciphertext       │
│  "v1"   │   │  96-bit base64url (16) │   │  128-bit base64url (22)│   │    Variable base64url  │
└─────────┴───┴────────────────────────┴───┴────────────────────────┴───┴────────────────────────┘
```

```typescript
// server/src/integrations/core/tokenManager.ts
export function encryptToken(plaintext: string, secretKeyHex: string): string {
  const iv = crypto.randomBytes(12); // 96-bit standard GCM IV
  const key = Buffer.from(secretKeyHex, 'hex');
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);

  let ciphertext = cipher.update(plaintext, 'utf8', 'base64url');
  ciphertext += cipher.final('base64url');
  const authTag = cipher.getAuthTag().toString('base64url');

  return `v1:${iv.toString('base64url')}:${authTag}:${ciphertext}`;
}
```

### Decryption Tamper Guard
When decrypting a token:
1. The 128-bit authentication tag is provided to `decipher.setAuthTag()`.
2. If an attacker modifies even a single bit in the ciphertext, IV, or version string, GCM decryption throws an authentication failure (`Unsupported state or unable to authenticate data`).
3. Decryption operations are strictly isolated inside the `TokenManager` service and never exposed through public API endpoints.

---

## 3. Database Isolation: `encrypted_social_tokens` Table

To prevent token leakage via common SQL injection vectors or accidental `SELECT * FROM social_accounts` queries, sensitive credentials are decoupled into a dedicated table:

```sql
CREATE TABLE encrypted_social_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_account_id UUID NOT NULL REFERENCES channel_accounts(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  encrypted_access_token TEXT NOT NULL,
  encrypted_refresh_token TEXT,
  token_expires_at TIMESTAMPTZ,
  token_type VARCHAR(50) DEFAULT 'Bearer',
  scopes TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT uq_channel_token UNIQUE (channel_account_id)
);

-- Deny read access to public roles; accessible only by backend service role
REVOKE ALL ON encrypted_social_tokens FROM anon, authenticated;
GRANT ALL ON encrypted_social_tokens TO service_role;
```

---

## 4. PKCE (RFC 7636) & Signed OAuth State

Rexora mandates **Proof Key for Code Exchange (PKCE)** and signed state nonces for all OAuth 2.0 authorization flows.

### Anti-CSRF Signed State Nonce
The authorization `state` parameter is generated with an HMAC-SHA256 signature containing a 15-minute expiration timestamp:

$$\text{State} = \text{base64url}(\text{json}(\{ \text{workspaceId}, \text{platform}, \text{nonce}, \text{expiresAt} \})) \,.\, \text{HMAC-SHA256}(\text{data}, \text{secret})$$

When the social network redirects back to `/api/v1/auth/social/:platform/callback`:
1. The signature is recomputed and compared using `crypto.timingSafeEqual()`.
2. The expiration timestamp is validated ($\text{expiresAt} > \text{Date.now()}$).
3. The nonce is checked for replay attacks.

### PKCE Code Challenge Generator
For platforms supporting PKCE (Google YouTube, Meta Instagram):
- `code_verifier`: 64-byte high-entropy cryptographic random string (A–Z, a–z, 0–9, `-`, `.`, `_`, `~`).
- `code_challenge`: $\text{base64url}(\text{SHA-256}(\text{code\_verifier}))$.
- `code_challenge_method`: `S256`.

---

## 5. Automated 48-Hour Proactive Token Refresh Worker

Rather than waiting for publishing failures due to expired tokens, Rexora's background scheduler continuously identifies tokens nearing expiration:

```typescript
// Detect tokens expiring within 48 hours
const expiringTokens = await db('encrypted_social_tokens')
  .where('token_expires_at', '<=', new Date(Date.now() + 48 * 3600 * 1000))
  .andWhereNotNull('encrypted_refresh_token');

for (const tokenRecord of expiringTokens) {
  await tokenManager.refreshAndPersistToken(tokenRecord.channel_account_id);
}
```

- **Distributed Mutex:** Token refresh operations acquire an advisory lease lock so multiple cluster nodes do not submit duplicate refresh requests to Google/Meta.
- **Graceful Failure Handling:** If a refresh attempt fails (e.g., user revoked permissions), the account is marked `NEEDS_RECONNECT`, and an in-app notification is sent to the workspace owner.
