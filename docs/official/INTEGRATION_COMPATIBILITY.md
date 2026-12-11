# Integration Compatibility

What Rexora can and cannot do with each platform, and what a user must supply before an integration works at all.

> **Read this first.** The three connectors validate payloads, hold encrypted tokens and queue jobs, but they do **not** send an HTTP request to the platform yet. Publishing returns `501 PROVIDER_TRANSPORT_NOT_IMPLEMENTED`. Every "Implemented" below means *the Rexora side is built*, not *the platform call works*.

## Capability matrix

| Capability | YouTube | Instagram | Facebook Page | TikTok | X | LinkedIn |
|---|---|---|---|---|---|---|
| OAuth connect (Rexora side) | Built | Built | Built | — | — | — |
| OAuth connect (platform call) | **Not written** | **Not written** | **Not written** | — | — | — |
| Disconnect | Yes | Yes | Yes | — | — | — |
| Token encryption | Yes | Yes | Yes | — | — | — |
| Payload validation | Yes | Yes | Yes | — | — | — |
| Publish (platform call) | **Blocked, 501** | **Blocked, 501** | **Blocked, 501** | — | — | — |
| Scheduling and queue | Yes | Yes | Yes | — | — | — |
| Read analytics | **Not written** | **Not written** | **Not written** | — | — | — |
| Multiple accounts per workspace | Yes | Yes | Yes | — | — | — |

`—` means **not supported**. There is no hidden support and no "coming soon" switch in the UI.

## Media format support

| Format | Clipper import | Media Library | Notes |
|---|---|---|---|
| MP4 (H.264/AAC) | Yes | Yes | The safest format for export |
| MOV | Yes | Yes | Codec dependent |
| WebM | Yes | Yes | Re-encoded on export |
| M4V | Yes | Yes | Treated as MP4 |
| Large files | Up to 500 MB per file | Size limit from storage policy | Memory grows with duration |

Audio: WAV, MP3, M4A, OGG and WebM import into Voice Studio. Export is 16-bit PCM WAV or WebM/Opus.

## What a user must supply

| Requirement | Who provides it | Why |
|---|---|---|
| Google Cloud project + OAuth client | The operator of the Rexora deployment | YouTube has no shared public client |
| Meta app + reviewed permissions | The operator | Instagram and Facebook publish only through a reviewed app |
| Verified business account | The user | Instagram publishing requires a Business or Creator account |
| HTTPS origin | The deployment | OAuth callbacks must match a registered redirect URI |
| Redirect URI registered | The operator, at each provider | A mismatch is the most common connect failure |

## Environment values involved

| Variable | Used by |
|---|---|
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | YouTube connect, Google sign-in |
| `META_APP_ID`, `META_APP_SECRET` | Instagram and Facebook connect |
| `PUBLIC_APP_URL` | Redirect URI base |
| `TOKEN_ENCRYPTION_KEY` | Encrypting every stored token |

All are server-side only. None is prefixed `NEXT_PUBLIC_`.

## Failure behaviour

| Situation | What Rexora does |
|---|---|
| Missing provider credentials | Connect is disabled with a clear message. No fake connection. |
| Provider returns an error | The provider message is stored on the post and shown. Status becomes `FAILED`. |
| Token expired and refresh fails | The account is marked for reconnection. Publishing stops for that account. |
| Media rejected by the provider | The reason is shown; the post is not marked published. |
| Provider rate limit hit | The job is requeued with backoff. |

## Known platform restrictions

1. **Instagram personal accounts cannot publish.** Business or Creator only.
2. **YouTube quota is daily and finite.** Heavy upload use will exhaust it.
3. **App review is mandatory** before real users can authorize a Meta or Google app.
4. **TikTok, X and LinkedIn require a new connector.** Nothing exists today.
5. **Analytics depth is limited** to what each API exposes. Rexora shows only what it receives, and an empty state when it receives nothing.
