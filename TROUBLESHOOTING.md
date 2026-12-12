# Troubleshooting

I list the symptom first, the cause second, the fix third. If your problem is not here, open an issue with the details at the bottom.

## Setup

| Symptom | Cause | Fix |
|---|---|---|
| `next: command not found` | Dependencies not installed | `npm install` |
| `Cannot find module .../server/dist/app/createApp.js` | Server was not built | `npm run build:server` or `npm run build` |
| Build warns `@next/swc-win32-x64-msvc ... not a valid Win32 application` | Corrupt or mismatched native SWC binary | Harmless; Next falls back to WASM. Delete `node_modules` and reinstall if the build is very slow. |
| Port 5173 in use | Another dev server is running | `npx next dev -p 5174` |
| Playwright error: browser not found | Chrome is not installed | `npx playwright install chrome` |

## Database and API

| Symptom | Cause | Fix |
|---|---|---|
| `/api/ready` returns `503` | Persistence not configured, or demo mode | Set the `SUPABASE_*` values and restart |
| Sign-in returns `401` | Wrong `SUPABASE_JWT_SECRET` | Copy it again from Supabase **Settings → API** |
| Sign-in asks for a code you did not set up | Two-factor is on for that account | Enter the six-digit code, or a recovery code. The codes were shown once during setup. |
| Sign-in works, every list is empty | Missing membership row, or RLS blocks the query | Check `workspace_members` for the user |
| `403` on an action that used to work | Role changed, or the workspace id is wrong | Check the role in **Team** |
| `429` responses | Rate limit hit | Wait a minute, or raise `RATE_LIMIT_MAX_REQUESTS` |
| Server exits at start with `SECURITY VIOLATION` | Production mode with a sample secret | Set real `SUPABASE_JWT_SECRET` and `TOKEN_ENCRYPTION_KEY` |

## Social accounts

| Symptom | Cause | Fix |
|---|---|---|
| Connect button does nothing | Provider credentials not configured | Set `GOOGLE_CLIENT_*` or `META_APP_*`; the button explains this in demo mode |
| `redirect_uri_mismatch` | Callback URL not registered at the provider | Register `<origin>/api/v1/auth/social/<platform>/callback` exactly |
| Instagram connect fails immediately | Personal account | Use a Business or Creator account linked to a Page |
| Publish fails with "permission" | App not reviewed, or scope missing | Complete app review, or use a listed test user |
| Publish returns `501` | The provider transport is not written yet | Expected. See [ROADMAP.md](ROADMAP.md). |
| Token shows "Expiring soon" | Normal before refresh | Press sync; a failed refresh sends the account to reconnection |
| Account disappears after refresh | Token decryption failed | The encryption key changed. Reconnect the account. |

## Media

| Symptom | Cause | Fix |
|---|---|---|
| Upload rejected | File too large or wrong type | 500 MB per clip; MP4, MOV, WebM, M4V |
| Upload fails near the end | Signed URL expired | Retry from the library screen |
| Media library shows no image | Private bucket, URL expired | Open the asset again; the app requests a fresh URL |
| Clipper render fails | Browser lacks H.264 encoding | Use Chrome or Edge on desktop; try MP4 input |

## Clipper and Voice Studio

| Symptom | Cause | Fix |
|---|---|---|
| No waveform | Audio decode failed | Try a different file, or convert to MP4/AAC |
| Render is very slow | Long clip, software decode | Shorten the clip; close other tabs |
| Microphone prompt never appears | Permission blocked, or `Permissions-Policy` denies it | Allow the microphone for the origin; `_headers` must say `microphone=(self)` |
| Recording is silent | Wrong input device | Pick another device in Voice Studio |
| Export is silent | Audio track not included | Check the track is not muted in the mixdown |

## Documentation

| Symptom | Cause | Fix |
|---|---|---|
| Images do not render on GitHub | Path is wrong or the file is untracked | Check the relative path from the Markdown file, and that the file is in `git ls-files` |
| Mermaid diagram does not render | Syntax error in a node label | Avoid unescaped quotes; keep labels short |
| Screenshots show an old UI | Captures not regenerated | `CAPTURE_DOCS=1 npx playwright test e2e/docs-screenshots.spec.ts --project="Desktop Chrome"` |

## Still stuck?

Send me:

1. The exact command or click path.
2. The error text, with any secret replaced by `REDACTED`.
3. Your Node version, browser version and operating system.
4. Whether demo mode or a real database was active.

Never include a token, a key, a database URL or another person's data. See [SUPPORT.md](SUPPORT.md).
