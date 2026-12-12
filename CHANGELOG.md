# Changelog

History is reconstructed from the real commit log. Dates are the commit dates. No entry describes work that is not in the tree.

Format follows *Keep a Changelog*. Versions follow the tags in the repository; where no tag exists, the entry is filed under the phase name that was used at the time.

## Unreleased, December work (2026-12-12)

### Added

- Luxury Noir, the new default surface: champagne gold on charcoal, a champagne gradient preset, and a picker in Settings under Theme & Appearance.
- A pre-paint theme bootstrap in the root layout. It reads the saved theme and gradient keys and applies the right class and data attributes before the first paint, so a reload no longer flashes another palette.
- `docs/user/APPEARANCE_AND_THEMES.md`, with the theme table, storage keys, measured contrast ratios and the steps for adding a theme.
- TOTP two-factor sign-in: setup, verify, disable and a challenge step on the login screen. RFC 6238 on Node `crypto`, with ten recovery codes.
- Account deletion request with a 30-day grace period and a cancel endpoint.
- Password strength meter on the sign-up form, and an optional magnetic button animation.
- One shared error page for 402 and 404, with motion that stays still when the user prefers reduced motion.
- `scripts/repo-stats.mjs`, which prints the counts quoted in the README.
- Issue forms, a pull request template, `CODEOWNERS`, `AUTHORS.md`, `.mailmap`, and a local README skill at `.agents/skills/readme-craft`.
- A hand-drawn SVG architecture diagram and a 1280 × 630 social preview card.

### Changed

- README rewritten around verified counts and real captures. The mascot table moved to `docs/assets/mascots/MANIFEST.md`.
- Hero image redrawn in a printed-ink style.
- The unused `/error/402` and `/error/404` routes removed; `/402` and `not-found.tsx` already cover those cases.

### Fixed

- The `AnimatedTabs` indicator started as a full-width overlay and stayed there under `prefers-reduced-motion`. It now measures the active tab before paint and snaps or glides according to the motion preference.
- The button active scale used an interpolated Tailwind class, which Tailwind cannot extract at build time. It is a static `active:scale-[0.98]` again.
- Both deploy workflows pinned an action commit that does not exist and published `./dist` for a Next.js app. They now check for the Netlify credentials first, report honestly, and deploy with `netlify-cli --build`.
- Removed two dead interfaces in the server database file that shadowed the new record types.

### Known limits in this work

- 2FA and deletion records live in memory. No database table and no deletion worker exist yet.
- The deploy commands have not run against a real site, because the repository has no Netlify secrets.

## Unreleased, public repository hardening (2026-12-11)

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
