# Roadmap

This roadmap separates what exists from what is planned. An item moves up only when it is in `main` and has been run.

**Legend:** ✅ shipped · 🧪 built, needs credentials to prove · 🔜 next · 💭 idea · 🚫 not planned

## Shipped

| Area | Item |
|---|---|
| ✅ | Multi-tenant workspaces with five roles, enforced in Express and in PostgreSQL row-level security |
| ✅ | 24-table schema across 10 migrations |
| ✅ | Supabase JWT sign-in in HTTP-only cookies, legacy demo token purged |
| ✅ | AES-256-GCM encryption for social tokens, service-role-only access |
| ✅ | Content studio with per-channel overrides and a phone preview |
| ✅ | Calendar, posts table, approvals, comments, tasks |
| ✅ | Media library with signed uploads and a private bucket |
| ✅ | Local video clipper: WebCodecs, `mp4-muxer`, six framing presets, kinetic subtitles, H.264/AAC export |
| ✅ | Voice Studio: multi-track, silence removal, six DSP presets, 16-bit PCM WAV export |
| ✅ | Team chat with private channels and membership checks |
| ✅ | Notifications feed and keyboard command palette |
| ✅ | Dark, AMOLED and light themes from a single token layer |
| ✅ | Playwright regression suite with desktop and mobile projects |
| ✅ | Public documentation, FAQ, legal drafts, mascots and diagrams |

## Built, needs credentials

These exist in code but were never executed against real services in this environment. The roadmap counts them as unproven.

| Area | Item | Blocker |
|---|---|---|
| 🔜 | **Provider HTTP transport** for YouTube, Instagram and Facebook | The connectors validate, encrypt and queue, but never call the platform. Publishing returns `501` until this is written. |
| 🧪 | YouTube upload with a resumable protocol | Needs the transport above, plus a Google Cloud project |
| 🧪 | Instagram 3-step container publish | Needs the transport above, plus a Meta app and review |
| 🧪 | Facebook Page feed posting | Needs the transport above, plus a Meta app |
| 🧪 | Scheduled publishing with recovery | Live Postgres |
| 🧪 | Analytics sync from providers | Live Postgres and provider tokens |
| 🧪 | Live row-level-security proof with two tenants | Live Postgres |

## Next

| Priority | Item | Why |
|---|---|---|
| 🔜 | Enable secret scanning, push protection, Dependabot and CodeQL on this repository | Free, and the highest-value remaining control |
| 🔜 | Upgrade `zod` to 4.x | Closes GHSA-mrhx-c7xc-m3w5 |
| 🔜 | Two-tenant RLS test suite in staging | The main unproven security claim |
| 🔜 | TikTok connector | Asked for, nothing exists |
| 🔜 | LinkedIn connector | Asked for, nothing exists |
| 🔜 | X connector | Asked for, nothing exists |
| 🔜 | Account deletion and data export endpoints | Needed for the privacy policy to be complete |
| 🔜 | Accessibility audit against WCAG 2.2 AA with a screen reader | Only automated checks exist today |

## Ideas, not scheduled

| | Item |
|---|---|
| 💭 | Approval rules by channel or by content type |
| 💭 | Multi-language captions in the clipper |
| 💭 | Team-level content templates |
| 💭 | On-device transcription for the clipper |

## Not planned

| | Item |
|---|---|
| 🚫 | Mass-follow or engagement automation. It breaks platform rules. |
| 🚫 | Storing social passwords. Rexora uses OAuth only. |
| 🚫 | Selling or sharing user content with third parties. |
| 🚫 | Open-sourcing the codebase. Rexora stays proprietary. |

## How priorities are chosen

1. Security and privacy gaps first.
2. Proof for features already built.
3. Requests from real users.
4. Everything else.

This file has no dates on purpose. A date that slips is worse than no date.
