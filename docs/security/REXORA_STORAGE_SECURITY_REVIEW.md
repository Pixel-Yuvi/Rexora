# Rexora Storage Provider Security Review

**Scope:** `server/src/services/storage/` (`types.ts`, `localStorageAdapter.ts`, `telegramBotAdapter.ts`, `teraboxAdapter.ts`, `storageHub.ts`, `index.ts`), `server/src/routes/storageRoutes.ts`, `server/src/__tests__/storageHub.test.ts`.  
**Review Status:** Self-review completed by `storage-integrations`; independent review by `@verifier` pending.

---

## 1. Encryption-at-Rest Audit (Repository Discrepancy Noted)

While inspecting existing repository crypto utilities, two AES-256-GCM implementations were found:

1. `server/src/utils/crypto.ts` (`encryptString` / `decryptString`) — uses a 16-byte IV and zero-pads short keys.
2. `server/src/integrations/core/tokenManager.ts` (`tokenManager.encryptToken` / `decryptToken`) — uses a standard 12-byte (96-bit) IV per NIST SP 800-38D, strictly requires a 64-hex-char (32-byte) `TOKEN_ENCRYPTION_KEY`, and serializes versioned `v1:<iv>:<authTag>:<ciphertext>` envelopes. Used across `server/src/services/authService.ts` and `server/src/database/persistentRepositories.ts`.

**Decision:** `TelegramBotAdapter` reuses `tokenManager.encryptToken` / `decryptToken` because it enforces the stricter 96-bit IV and key-length invariant and matches existing production call sites.

**Operational requirement:** Production deployments MUST set a unique 32-byte hex `TOKEN_ENCRYPTION_KEY` (already enforced by `server/src/config/env.ts` when `NODE_ENV === 'production'`).

---

## 2. Threat Model & Controls

| Threat | Control Implemented | Residual Risk / Follow-Up |
| :-- | :-- | :-- |
| **Path traversal (`../`, `..\`, absolute paths, drive letters, UNC, null bytes, ADS, arbitrary HTTP `rootDir`)** | HTTP `localConfigSchema` omits `rootDir` (strict `.strict()`, fails closed with `400`) so routes always bind to operator `REXORA_LOCAL_STORAGE_DIR`; `parseRelativeSegments()` + `path.relative()` containment check + strict filename sanitizer blocking separators, control chars, leading/trailing dots, `.rexora-tmp-*`, and Windows reserved names (`CON`..`LPT9`). | None observed within unit tests; ensure reverse proxy rejects double-encoded traversal too. |
| **Sibling-prefix bypass (`ws-1` vs `ws-1-evil`)** | Uses `path.relative(rootReal, candidate)` and checks `startsWith('..')` or `isAbsolute()`, never naive `startsWith(rootReal)`. | Verified by unit test. |
| **Symlink / junction escape & TOCTOU overwrite** | Every segment checked via `lstat()` + `realpath()`; symlinks rejected in `connect`, `upload`, `download`, `delete`, `createFolder`, `getFileMetadata`, and skipped in `listFiles`/`getQuota`; temp files created with `O_CREAT \| O_EXCL \| O_NOFOLLOW` where OS provides `O_NOFOLLOW`. | On Windows, Node's `O_NOFOLLOW` may be `0`; containerizing self-hosted local storage on Linux gives kernel-level `O_NOFOLLOW` guarantees. |
| **File spoofing / MIME confusion / XSS upload** | Explicit extension-to-MIME allowlist excluding `.exe`, `.sh`, `.bat`, `.ps1`, `.html`, `.js`, and `.svg`. Enforces extension match, non-empty size, hard byte caps, and magic-byte/text-NUL verification (`application/json` also JSON-parsed). Downloads served with `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff`, and `Cache-Control: no-store`. | Magic-byte checks are a first-stage filter only — they do NOT detect polyglot files or embedded malware. |
| **Malware uploads** | Strict allowlist + size caps + attachment-only downloads reduce blast radius. | **UNVERIFIED / Phase 2:** No AV engine (e.g., ClamAV / cloud scanning) or image decode/re-encode (`sharp` with `limitInputPixels`) is wired yet. Add before exposing public/shared download URLs. |
| **SSRF (Telegram Bot API & file download URLs)** | Hard-locked to `https://api.telegram.org` on standard port `443` (`parsed.port && parsed.port !== '443'` rejected); rejects non-HTTPS, embedded credentials, loopback (`localhost`, `127.0.0.1`, `::1`), RFC 1918 private IPs, link-local (`169.254.x.x`), and `.local`/`.internal` hosts. Uses `redirect: 'error'` so bot tokens cannot follow redirects to untrusted hosts. Validates `getFile.file_path` against traversal, scheme injection, and query/fragment characters. | If self-hosted `tdlib/telegram-bot-api` is ever supported, gate its URL behind a server-operator env variable (never user-supplied request fields). |
| **Secret leakage (tokens, cookies, passwords)** | Bot token accepted only in POST JSON body (never URL paths/query strings, so `requestLogger.ts` cannot record it). Encrypted immediately via AES-256-GCM; never included in `StorageConnectionState`, `StorageDeviceSummary`, API responses, or `lastOperation`. `redactSecrets()` scrubs `/bot<TOKEN>` and exact secret strings from error messages. TeraBox config uses `.strict()` Zod schema rejecting `password`/`cookie` fields. | Audit upstream APM/crash-reporting tools to ensure request bodies are scrubbed before capture. |
| **Cross-tenant IDOR / privilege escalation** | Every route uses `authMiddleware` + `requireRole` (+ `requireCapability('admin_control')` for connect/verify/default/reconnect/disconnect/remove, and `requireCapability('manage_media')` for upload/delete/createFolder). `StorageHub.requireDevice(workspaceId, connectionId)` enforces strict workspace ownership, returning `404` on cross-workspace lookups. | Add `storageConnection` to `OWNED_ENTITY_RULES` in `rbacGuard.ts` once backed by Supabase PostgreSQL. |
| **Memory exhaustion / DoS** | `TelegramBotAdapter.readBoundedBody()` streams response chunks with a strict `20 MB` cap even if Telegram underreports `file_size`. `storageRoutes.ts` inherits `createApp.ts`'s `10mb` JSON limit; `listFiles` caps `limit` at `1000`. | Large raw media uploads (> ~7 MB decoded base64) should move to streaming multipart or presigned S3 URLs rather than increasing `express.json` limit. |
| **Terms-of-service / legal compliance** | TeraBox adapter fails closed with HTTP `501` referencing `https://www.terabox.com/integrations` and `https://www.terabox.com/terms/duty`. Telegram adapter uses official Bot API only and warns against treating channels as unlimited/archival storage. | Obtain formal written API approval from TeraBox before enabling any live TeraBox transport. |

---

## 3. Known Limitations & Remaining Work

1. **In-memory registry (`StorageHub`) & no Telegram DB index yet:** Connections reset on server restart until the Supabase `storage_connections` and `storage_file_refs` migrations (with RLS enabled) are added. No local JSON files are written (`PROJECT_RULES.md` §1.4).
2. **Route mounting pending:** `server/src/routes/v1Router.ts` has not been edited yet; coordinator will wire `/storage` after `@verifier` sign-off.
3. **Malware scanning & image re-encoding:** Not yet implemented (no `file-type`, `sharp`, or ClamAV integration added in this slice).
4. **No live external probe:** Telegram Bot API calls were verified strictly against mocked `fetch` responses (`zero` live bot tokens or real TeraBox credentials used).
5. **TDLib user-account mode:** Evaluated in architecture doc only; intentionally not implemented due to account-wide blast radius and native daemon constraints.

---

## 4. Verification Checklist

- [x] Zero hardcoded secrets, bot tokens, passwords, or session cookies.
- [x] Zero scraping, CAPTCHA/2FA bypass, or unofficial client impersonation.
- [x] Zero fake quotas or simulated upload successes.
- [x] Strict Zod validation on route params, queries, and bodies (including `.strict()` on config objects).
- [x] Workspace isolation enforced in `StorageHub` and covered by cross-tenant test.
- [x] `nosniff`, `attachment`, and `no-store` headers set on download endpoint.
- [ ] Independent `@verifier` security audit and `v1Router.ts` mounting (pending).
