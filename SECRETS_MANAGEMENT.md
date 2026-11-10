# Rexora Secrets Management & Cryptographic Key Rotation Standard

## 1. Secrets Classification & Storage Matrix

| Secret Name | Sensitivity Level | Storage Vault | Rotation Cadence | Emergency Procedure |
| :--- | :---: | :--- | :---: | :--- |
| **Database Credentials** | **CRITICAL** | Netlify Secrets / Supabase Vault | 90 days | Immediate Supabase password reset |
| **Token Encryption Key (`TOKEN_ENCRYPTION_KEY`)** | **CRITICAL** | Netlify Secrets Vault | 180 days | Versioned re-encryption script (`v1` $\rightarrow$ `v2`) |
| **Supabase Service Role Key** | **CRITICAL** | Netlify Secrets Vault | 180 days | Supabase Dashboard key regeneration |
| **Google OAuth Client Secret** | **HIGH** | Netlify Secrets Vault | 365 days | Google Cloud Console secret rotation |
| **Meta App Secret** | **HIGH** | Netlify Secrets Vault | 365 days | Meta App Dashboard secret regeneration |
| **JWT Signing Secret** | **HIGH** | Netlify Secrets Vault | 90 days | Multi-key graceful rotation window |

---

## 2. Token Encryption Key Rotation Protocol

Rexora utilizes **versioned token envelopes** (`v1:iv:authTag:ciphertext`).
This architecture enables zero-downtime key rotation:

```mermaid
sequenceDiagram
    autonumber
    participant Sec as Security Engineer
    participant Server as Rexora Worker / Migration Script
    participant DB as encrypted_social_tokens

    Note over Sec,DB: Phase 1: Deploy New Key as v2
    Sec->>Server: Injects TOKEN_ENCRYPTION_KEY_V2
    Server->>Server: Configures TokenManager with Primary Key (v2) and Fallback Key (v1)

    Note over Sec,DB: Phase 2: In-Place Batch Re-Encryption
    loop For each token in DB
        Server->>DB: Reads token record (version: v1)
        Server->>Server: Decrypts using Key v1
        Server->>Server: Encrypts using Key v2 (v2:iv:tag:ciphertext)
        Server->>DB: Updates record with v2 envelope
    end

    Note over Sec,DB: Phase 3: Decommission Old Key
    Sec->>Server: Removes TOKEN_ENCRYPTION_KEY_V1
```

---

## 3. Accidental Secret Exposure Incident Runbook

If any credential or token is accidentally exposed in logs, error traces, or public repositories:
1. **Revoke Immediately:** Revoke the exposed secret within 15 minutes at the provider (Google Cloud Console, Meta App Dashboard, Supabase).
2. **Rotate Dependent Tokens:** Regenerate and deploy new credentials across all active environments.
3. **Audit Access Logs:** Inspect Google/Meta and Supabase audit logs for unexpected IP calls during the exposure window.
4. **Invalidate Sessions:** Terminate active sessions and trigger user password reset if user credentials were compromised.
