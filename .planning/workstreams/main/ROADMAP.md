# Roadmap

Two lists: what exists, and what does not. An item moves up only when it is in `main` and has been run.

## Shipped

| Area | Item |
|---|---|
| Workspaces | Multi-tenant workspaces with five roles, enforced in Express and in row-level security |
| Database | 24 tables across 10 migrations |
| Sign-in | Supabase JWT in HTTP-only cookies, with TOTP two-factor setup, verify, disable and challenge |
| Account | Deletion request with a 30-day grace period, and a cancel step |
| Tokens | AES-256-GCM encryption for social tokens, service-role-only access |
| Content | Studio with per-channel overrides and a phone preview; calendar, posts table, approvals, comments, tasks |
| Media | Library with signed uploads and a private bucket |
| Video | Local clipper: WebCodecs, `mp4-muxer`, six framing presets, kinetic subtitles, H.264/AAC export |
| Audio | Voice Studio: multi-track, silence removal, six DSP presets, 16-bit PCM WAV export |
| Team | Chat with private channels and membership checks; notifications; keyboard command palette |
| Themes | Luxury Noir with champagne, dark, AMOLED and light from one token layer |
| Errors | One shared page for 402 and 404, with motion that respects `prefers-reduced-motion` |
| Tests | 112 Jest tests in 17 suites; 9 Playwright specs with desktop and mobile projects |
| Repository | Issue forms, pull request template, CODEOWNERS, CI, CodeQL, guarded deploy workflows, and a stats script that prints the counts in the README |

## Built, needs credentials

Code exists. It has never run against the real service in this environment, so it does not count as done.

| Item | Blocker |
|---|---|
| Provider HTTP transport for YouTube, Instagram and Facebook | The connectors validate, encrypt and queue, but never call the platform. Publishing returns `501` until this is written. |
| YouTube upload with a resumable protocol | Needs the transport above, plus a Google Cloud project |
| Instagram container publish | Needs the transport above, plus a Meta app and review |
| Facebook Page feed posting | Needs the transport above, plus a Meta app |
| Scheduled publishing with recovery | A live Postgres |
| Analytics sync from providers | A live Postgres and provider tokens |
| Two-tenant row-level-security proof | A live Postgres |

## Next

| Priority | Item | Why |
|---|---|---|
| 1 | Provider transport for one platform, end to end | Without it, nothing can actually publish |
| 2 | Postgres tables for 2FA and deletion records, plus a worker that completes a deletion at `scheduledAt` | Today both reset on restart and no deletion ever completes |
| 3 | Two-tenant row-level-security test in staging | The main unproven security claim |
| 4 | Shared rate-limit store | The current counter is per instance |
| 5 | Data export endpoint | The privacy draft promises it |
| 6 | Accessibility audit with a screen reader | Only automated checks exist today |
| 7 | TikTok connector | Asked for, nothing exists |
| 8 | LinkedIn connector | Asked for, nothing exists |
| 9 | X connector | Asked for, nothing exists |

## Phase 18: Competitive Feature Integration (NEW)

| Phase | Name | Priority | Status |
|-------|------|----------|--------|
| 18.1 | Scheduler Core | P0 | Planned |
| 18.2 | AI Content Engine | P0-P1 | Planned |
| 18.3 | Engagement Hub | P0-P1 | Planned |
| 18.4 | Analytics & Intelligence | P0-P1 | Planned |
| 18.5 | Workflow & Collaboration | P1 | Planned |
| 18.6 | Creative Studio | P2 | Planned |
| 18.7 | Intelligence Layer | P2-P3 | Planned |

## Ideas, not scheduled

- Approval rules by channel or content type.
- Multi-language captions in the clipper.
- Team-level content templates.
- On-device transcription for the clipper.

## Not planned

- Mass-follow or engagement automation. It breaks platform rules.
- Storing social passwords. Rexora uses OAuth only.
- Selling or sharing user content with third parties.
- Open-sourcing the codebase. Rexora stays proprietary.

## How priorities are chosen

1. Security and privacy gaps first.
2. Proof for features that are already built.
3. Requests from real users.
4. Everything else.

This file has no dates on purpose. A date that slips is worse than no date.
