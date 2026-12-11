# Changelog

History is reconstructed from the real commit log. Dates are the commit dates. No entry describes work that is not in the tree.

Format follows *Keep a Changelog*. Versions follow the tags in the repository; where no tag exists, the entry is filed under the phase name that was used at the time.

## Unreleased — public repository hardening (2026-12-11)

### Security

- **Closed a false publish-success path.** The YouTube, Instagram and Facebook connectors returned `success: true` with a generated id and never contacted the platform. `assertProviderTransport()` now throws `501 PROVIDER_TRANSPORT_NOT_IMPLEMENTED` unless `REXORA_ALLOW_SIMULATED_PROVIDER=true` is set for a local experiment. A test asserts the guard.
- Removed 19 personal screenshots from version control. The files remain on the owner's disk.
- Removed the owner's name, personal email address, local Windows paths, the Supabase project reference and Netlify site and deploy identifiers from 114 tracked files.
- Removed the hardcoded Supabase project fallback from `next.config.mjs`. Builds now read only the environment.
- Added a real server-side session gate to workspace routes. Previously the cookie was read and the result was ignored.
- Removed `public/_redirects`, whose catch-all rule pointed at a file that does not exist in an App Router build.
- Aligned `public/_headers` so Voice Studio keeps microphone access (`microphone=(self)`).
- Disabled the `X-Powered-By` header.
- Replaced two other people's personal email addresses in demo data with `example.com` placeholders.

### Added

- `robots.ts` and `sitemap.ts`. Private routes are excluded and marked `noindex`.
- Root `.env.example` with placeholders only. The README referred to a file that did not exist.
- "Demo workspace · sample data" badge in the application shell.
- Original mascots: Rexi, Nova, Pixel and Astra.
- Hero banner and a 1200 × 630 Open Graph card.
- Security audit, remediation tracker, baseline exposure report, Cloudflare assessment and a Git history rewrite procedure.
- Product quality audit, bug fix tracker and social account testing report.
- User guides, official platform documentation and legal drafts.

### Changed

- README rewritten around verified capability and honest status.
- `ASSET_LICENSES.md` rewritten with real provenance for every asset.

## Phase E — Creative Studio (2026-12-09)

- Local video clipper using WebCodecs and `mp4-muxer`: trim, split, reorder, six framing presets, kinetic subtitles, H.264/AAC export.
- Voice Studio: multi-track recording, silence detection and removal, six `OfflineAudioContext` presets, 16-bit PCM WAV export.
- Migration `20261209000011` adds `creative_projects`.

## Phase D — Chat and analytics hardening (2026-12-08)

- Migration `20261208000010` hardens chat membership and analytics policies.
- Analytics controller and cross-network metric aggregation.

## Phase C — Media and settings (2026-12-08)

- Migration `20261208000009`: media assets, folders and workspace settings persistence.
- Signed upload URLs and a private media bucket.

## Phase B — RLS and persistence hardening (2026-12-06)

- Migration `20261206000008`: policy fixes for chat and comments, profile sync.
- Perspective repositories replace the in-memory store for server paths.

## Phase A — Production wiring (2026-12-02)

- Single repository layout: Next.js app plus Express API in one deployment.
- Health and readiness routes under `/api`.
- CI quality gate, deploy previews and a production workflow.
- MCP handler and AI council runner.

## Earlier — foundation (2026-11)

- Multi-tenant schema with 21 tables and row-level security.
- Authentication with Supabase JWTs, RBAC with five roles, encrypted social tokens.
- Social connectors for YouTube, Instagram and Facebook.
- Publishing queue with `FOR UPDATE SKIP LOCKED` and stuck-job recovery.
- Design system, 30 screen specifications and a Playwright regression suite.
