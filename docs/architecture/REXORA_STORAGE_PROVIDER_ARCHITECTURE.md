# Rexora Storage Provider Architecture

**Status:** Phase 1 Backend Adapters Implemented (Route Mount Pending Coordinator Review)  
**Scope:** `server/src/services/storage/`, `server/src/routes/storageRoutes.ts`, `server/src/__tests__/storageHub.test.ts`

---

## 1. Design Principles

1. **Unified provider contract:** Every storage backend implements `StorageProviderAdapter` (`server/src/services/storage/types.ts`) with explicit capability flags and typed RFC 7807-compatible errors (`StorageError`).
2. **Honesty over fake metrics:** Providers that do not expose storage quotas or native listings report `supported: false` and `null` byte counts. No simulated upload successes or fabricated "unlimited storage" claims exist.
3. **Fail-closed integrations:** Missing credentials fail with HTTP `400` / `501` (`STORAGE_NOT_CONFIGURED`). Unapproved third-party integrations (TeraBox) fail closed with HTTP `501`.
4. **Zero unofficial access patterns:** Rexora does not scrape web interfaces, collect third-party passwords, import browser cookies, bypass CAPTCHA/2FA, or impersonate unofficial clients.
5. **Least-privilege tenant scoping:** Every route derives workspace context from Rexora's existing `authMiddleware` + `requireRole` + `requireCapability` middlewares, and `StorageHub` scopes every `connectionId` lookup strictly to `workspaceId`.

---

## 2. Adapter Contract (`StorageProviderAdapter`)

Defined in `server/src/services/storage/types.ts`:

- `connect(config)` / `disconnect()` / `getConnectionStatus()`
- `getCapabilities()` — explicit boolean flags plus `maxUploadBytes`, `maxDownloadBytes`, and `requiresPersistentIndexForListing`
- `listFiles(options?)` / `getFileMetadata(fileRef)`
- `upload(input)` / `download(fileRef)` / `delete(fileRef)`
- `createFolder(folderPath)`
- `getQuota()` — returns `{ supported, usedBytes, availableBytes, totalBytes, fileCount, measuredAt, note? }`
- `verifyConnection()` — live non-destructive health probe

Typed `StorageError` extends `HttpError` (`server/src/utils/problemDetails.ts`), so Express's existing `errorHandler` emits RFC 7807 `application/problem+json` without modifying `errorHandler.ts`:

| Error Code | Default HTTP Status | Meaning |
| :-- | :--: | :-- |
| `STORAGE_NOT_CONFIGURED` | `501` (`400` on invalid connect input) | Missing credentials or pending provider API approval |
| `PATH_TRAVERSAL_BLOCKED` | `400` | Traversal segment, absolute path, null byte, reserved name, or symlink |
| `INVALID_MIME_TYPE` | `415` (`400` on empty file) | Disallowed MIME, extension mismatch, or magic-byte mismatch |
| `FILE_TOO_LARGE` | `413` | File exceeds adapter size limit |
| `UNSUPPORTED_OPERATION` | `501` (`400` if missing required `message_id`) | Operation not supported by provider protocol |
| `PROVIDER_API_ERROR` | `502` (`429` on rate limit, `409` on conflict) | Upstream network/API failure (secrets redacted) |
| `FILE_NOT_FOUND` | `404` | Target file/folder or workspace connection not found |

---

## 3. Provider Matrix (Current Implementation)

| Capability | Local Self-Hosted (`local`) | Official Telegram Bot API (`telegram_bot`) | TeraBox (`terabox`) |
| :-- | :--: | :--: | :--: |
| Status | Ready (requires `REXORA_LOCAL_STORAGE_DIR` or `rootDir`) | Ready (requires user Bot Token + Channel Chat ID) | Pending official API approval (`501`) |
| Upload limit | 50 MiB default (configurable) | 50 MB (`sendDocument`, standard Bot API host) | `null` |
| Download limit | 50 MiB default (configurable) | 20 MB (`getFile`, standard Bot API host) | `null` |
| Native folders | Yes | No (`501 UNSUPPORTED_OPERATION`) | No |
| Native file listing | Yes | No — requires optional `TelegramFileIndex` DB backing | No |
| Quota bytes | Real workspace `usedBytes` + `fs.statfs` when OS supports it (else `null`) | `supported: false` (`null` bytes) | `supported: false` (`null` bytes) |
| Live `verifyConnection()` | Atomic probe write/delete | `getMe` (`is_bot`) + `getChat` | `501 STORAGE_NOT_CONFIGURED` |

> **Important JSON Upload Limit Note:** `server/src/app/createApp.ts` configures `express.json({ limit: '10mb' })`. Consequently, base64 JSON uploads via `POST /api/v1/storage/connections/:connectionId/upload` are bounded to roughly `~7 MB` decoded binary per request. Production media pipelines handling up to 50 MB (or larger S3 objects) should add a dedicated streaming multipart upload route or signed direct-to-provider upload flow.

---

## 4. Provider Details & Tradeoffs

### 4.1 Local Self-Hosted Filesystem (`localStorageAdapter.ts`)

- Scopes each workspace inside `<realpath(rootDir)>/<workspaceId>` (validated against `^[a-zA-Z0-9][a-zA-Z0-9_-]{0,99}$`).
- Rejects `..`, `.`, leading `/` or `\`, drive letters (`C:`), UNC paths, null bytes, NTFS ADS colons, internal `.rexora-tmp-*` names, and Windows reserved device names (`CON`, `PRN`, `AUX`, `NUL`, `COM1-9`, `LPT1-9`).
- Uses `path.relative(rootReal, candidate)` to prevent sibling-prefix escapes (e.g. `ws-1` vs `ws-1-evil`).
- Blocks symlinks and directory junctions across every path segment via `lstat()` + `realpath()` and opens temp/read handles with `O_NOFOLLOW` where the OS provides it.
- Performs atomic writes (`O_CREAT | O_EXCL` temp file -> `writeFile` -> `sync` -> `close` -> `rename`, with cleanup on failure) and calculates SHA-256 checksums.
- Computes honest `usedBytes` and `fileCount` by recursively walking regular non-symlink files, and obtains `availableBytes` / `totalBytes` via `fs.promises.statfs` when available.

### 4.2 Official Telegram Bot API (`telegramBotAdapter.ts`)

- Strictly uses `https://api.telegram.org/bot<TOKEN>/...` (custom hosts rejected; loopback/private/link-local hosts rejected).
- Encrypts `{ botToken, chatId, apiBaseUrl }` immediately using Rexora's existing AES-256-GCM helper (`tokenManager.encryptToken` / `decryptToken`, 96-bit IV, `v1:<iv>:<authTag>:<ciphertext>` envelope keyed by `TOKEN_ENCRYPTION_KEY`).
- Stores composite `fileRef` as `<messageId>:<fileId>` so both `getFile` downloads and `deleteMessage` deletions work unambiguously.
- Streams `getFile` responses through a hard `20 MB` byte cap so an inaccurate upstream `file_size` cannot exhaust server memory.
- Clearly distinguishes Bot API mode from user-account TDLib mode and never claims "unlimited storage."
- **Persistence caveat:** In Phase 1, `StorageHub` holds connections in memory (complying with `PROJECT_RULES.md` §1.4: zero JSON file persistence) and exposes `TelegramBotAdapter.getEncryptedConfigNote()` plus the `TelegramFileIndex` interface so a future Supabase PostgreSQL migration (`storage_connections` + `storage_file_refs` with RLS) can persist encrypted credentials and uploaded file references.

### 4.3 Evaluation: TDLib User-Account Mode (Not Implemented)

Compared against Official Bot API mode:

| Dimension | Official Bot API (Implemented) | TDLib User-Account Mode (Evaluated Only) |
| :-- | :-- | :-- |
| Authorization | User-supplied BotFather token + channel ID | Phone number + SMS/app login code + optional 2FA password |
| File size limit (default host) | 50 MB upload / 20 MB download | Up to 2 GB (4 GB Premium) — subject to Telegram terms/limits |
| Session persistence | Stateless AES-256-GCM token envelope | Stateful encrypted TDLib SQLite session DB + persistent local disk |
| Revocation & blast radius | Revoke single bot token via `@BotFather` | Full user account access; compromise exposes personal chats unless isolated |
| Native binary / hosting tradeoff | Pure TypeScript HTTPS (`fetch`), serverless-friendly | Requires compiled C++/WASM `libtdjson`, long-lived worker daemon (conflicts with `PROJECT_RULES.md` §1.5 on serverless functions!) |
| Recommendation | Default for Rexora MVP | Defer; only consider as an optional self-hosted Docker worker plugin with explicit user risk acknowledgement and OS-level encrypted volume |

*Note on self-hosted Bot API server:* Running `tdlib/telegram-bot-api` locally raises Bot API limits up to 2 GB without user-account login, though it still requires a self-hosted container. Enabling custom `apiBaseUrl` should require an explicit operator env allowlist (not end-user input) to avoid SSRF.

### 4.4 TeraBox (`teraboxAdapter.ts`)

- Implements `StorageProviderAdapter` and fails closed with HTTP `501` / `STORAGE_NOT_CONFIGURED` on every active operation (`connect`, `verifyConnection`, `listFiles`, `getFileMetadata`, `upload`, `download`, `delete`, `createFolder`).
- Error messages and capability notes explicitly cite:
  - Official integrations portal: `https://www.terabox.com/integrations`
  - Acceptable-use / duty terms: `https://www.terabox.com/terms/duty`
- Zero scraping, zero TeraBox password collection, zero browser cookie import, zero CAPTCHA/2FA bypass, zero unofficial client impersonation.
- Schema validation on `POST /api/v1/storage/connections` uses `.strict()` on `terabox.config` so unexpected `password`/`cookie` keys are rejected immediately at HTTP `400`.

---

## 5. Phase 2 Roadmap: S3-Compatible Self-Hosted Adapter

A future `s3CompatibleAdapter.ts` (`providerId: 's3_compatible'`) should target MinIO, Cloudflare R2, Backblaze B2, and AWS S3 using official AWS SDK v3 (`@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner`):

1. **Direct presigned PUT/GET uploads:** Eliminates routing large video files (> 10 MB) through Express memory.
2. **Prefix-scoped IAM & KMS encryption:** Scope credentials to `workspaces/<workspaceId>/` with SSE-S3 or SSE-KMS.
3. **SSRF controls for custom endpoints:** Operator-configured endpoint allowlist, disallow link-local/private metadata IPs (`169.254.169.254`), enforce HTTPS in production.
4. **Honest quota:** S3 APIs do not return bucket capacity limits natively; report real workspace `usedBytes` via lifecycle/DB accounting and `availableBytes: null`.
5. **Supabase metadata tables:** Add `storage_connections` (storing only safe metadata + `encrypted_config_note` envelope) and `storage_file_refs` (backing index for Telegram Bot API and cross-provider asset search) with strict PostgreSQL RLS enabled.

---

## 6. Route Mounting Snippet (For Coordinator Review in `v1Router.ts`)

`server/src/routes/v1Router.ts` was intentionally NOT modified. After independent review, mount as:

```ts
import { storageRoutes } from './storageRoutes.js';
// ...
v1Router.use('/storage', storageRoutes);
```

All endpoints under `/api/v1/storage` enforce `authMiddleware` and workspace-scoped RBAC.
