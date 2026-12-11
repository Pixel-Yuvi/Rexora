# Rexora Webhook Ingestion & Cryptographic Verification Architecture

## 1. Overview & Threat Vector Ingestion

Rexora consumes asynchronous event webhooks from external social platforms:
- **Meta (Instagram & Facebook):** Container transcoding completion, direct messages, comments, feed status changes, token invalidations.
- **YouTube (Google PubSubHubbub / WebSub):** Video upload processing completions, copyright claims, live stream state changes.

Because public webhook endpoints are exposed directly to the internet, they are prime targets for spoofing, replay attacks, and denial-of-service attempts. Rexora enforces strict cryptographic signature verification and immediate async queue offloading.

---

## 2. Ingestion Pipeline & Architecture

```
Internet Request (POST /api/v1/webhooks/:platform)
          │
          ▼
┌─────────────────────────────────┐
│ Raw Body Buffer Capture         │  (Preserves exact byte sequence before JSON parsing)
└────────────────┬────────────────┘
                 │
                 ▼
┌─────────────────────────────────┐
│ Cryptographic Signature Check   │  Meta: X-Hub-Signature-256 (HMAC-SHA256)
│ (crypto.timingSafeEqual)        │  YouTube: X-Hub-Signature (HMAC-SHA1/SHA256)
└────────────────┬────────────────┘
                 │ (Pass)
                 ▼
┌─────────────────────────────────┐
│ Replay & Timestamp Drift Guard  │  Validates |t_now - t_event| <= 300 seconds
└────────────────┬────────────────┘
                 │
                 ▼
┌─────────────────────────────────┐
│ Fast 200 OK Response (< 100ms)  │  (Satisfies platform webhook delivery SLA)
└────────────────┬────────────────┘
                 │
                 ▼
┌─────────────────────────────────┐
│ Asynchronous Queue Offload      │  Emits internal job to background event queue
└─────────────────────────────────┘
```

---

## 3. HMAC-SHA256 Signature Verification

### Meta Graph API (`X-Hub-Signature-256`)
Meta signs the raw payload with the application's `APP_SECRET` using SHA-256:

```typescript
export function verifyMetaWebhookSignature(
  rawBody: Buffer,
  signatureHeader: string | undefined,
  appSecret: string
): boolean {
  if (!signatureHeader || !signatureHeader.startsWith('sha256=')) {
    return false;
  }

  const expectedSignature = signatureHeader.slice(7); // Remove 'sha256=' prefix
  const hmac = crypto.createHmac('sha256', appSecret);
  hmac.update(rawBody);
  const calculatedSignature = hmac.digest('hex');

  const expectedBuffer = Buffer.from(expectedSignature, 'hex');
  const calculatedBuffer = Buffer.from(calculatedSignature, 'hex');

  if (expectedBuffer.length !== calculatedBuffer.length) {
    return false;
  }

  // Constant-time comparison to prevent timing attacks
  return crypto.timingSafeEqual(expectedBuffer, calculatedBuffer);
}
```

### Critical Security Rule: Raw Body Preservation
In Express, standard JSON parsers (`express.json()`) mutate whitespace and character encoding. Rexora configures the body parser with `verify: (req, res, buf) => { req.rawBody = buf; }`, ensuring signature verification operates on the exact byte sequence received over the wire.

---

## 4. Replay Attack Protection

To prevent an eavesdropper from intercepting a valid signed payload and resubmitting it maliciously:
1. **Timestamp Drift Window:** Every event payload containing a timestamp header (`X-Hub-Timestamp`) is checked against the server clock:
   $$|t_{\text{current}} - t_{\text{event}}| \le 300\text{ seconds (5 minutes)}$$
2. **Nonce Deduplication Cache:** Event IDs (`entry[0].id` or `hub.challenge`) are recorded in an in-memory/Redis LRU set with a 1-hour TTL. Duplicate incoming IDs are immediately dropped with `200 OK` (to prevent Meta retries) without triggering redundant business logic.

---

## 5. Webhook Handshake Verification (`hub.challenge`)

During initial webhook setup, platforms issue a `GET` request with challenge tokens:
- **Meta Challenge Route:**
  ```typescript
  router.get('/api/v1/webhooks/meta', (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode === 'subscribe' && token === process.env.META_WEBHOOK_VERIFY_TOKEN) {
      return res.status(200).send(challenge);
    }
    return res.status(403).json({ error: 'Verification token mismatch' });
  });
  ```
