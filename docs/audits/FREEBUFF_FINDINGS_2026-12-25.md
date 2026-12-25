# Freebuff findings list — 2026-12-25

**Role:** supporting verification only. Antigravity is the lead implementation agent.
**Rule followed:** no shared file edited, no commit, no push, no delete.
**Snapshot time:** 13:05 IST. **Branch:** `main` at `b60a475` (1 ahead of `origin/main` `7f5deff`).

This file keeps the four defects from my baseline report in a separate list. Antigravity fixed all four in the working tree at about 13:00 IST. I only checked the source text by search and read; the four gate commands have **not** been rerun since those edits.

---

## A. The four reported defects

| ID | Defect | Original evidence | Current state in working tree | My check |
| :--- | :--- | :--- | :--- | :--- |
| F-01 | AI drafts sent to unauthenticated `api.kilo.ai` (SEC-NEW-01) | `server/src/services/aiAssistantService.ts:199` | `api.kilo.ai` no longer appears in `server/src` or `src`, except inside the new test name. `phase4.hardening.test.ts` asserts no network call and fallback provenance. | VERIFIED FACT (text search and read); test result not yet rerun |
| F-02 | Instagram and Facebook connectors returned fake `IGQV_*` / `EAAB_*` tokens (SEC-NEW-02) | `instagramConnector.ts:62,93`; `facebookConnector.ts:60,91` | Search finds no `IGQV_` or `EAAB_` in `server/src/integrations`. New tests expect `501 PROVIDER_TRANSPORT_NOT_IMPLEMENTED` on exchange and refresh. | VERIFIED FACT (text search and read); test result not yet rerun |
| F-03 | Theme enum rejected `luxury` and `amoled`; migration 14 was described but missing (SEC-NEW-03) | `authRoutes.ts:67`; `core_schema.sql:29` | `authRoutes.ts` now allows `dark, luxury, amoled, light, system`; client types in `AuthProvider.tsx` and `src/services/auth.ts` match. `supabase/migrations/20261225000014_profile_theme_and_preferences.sql` now exists and is idempotent. | VERIFIED FACT (text search and file read); not applied to any database (`BLOCKED`, no Supabase credentials) |
| F-04 | Profile saved only in `localStorage`; avatar URL accepted any value (SEC-NEW-04) | `src/lib/profile-customization.tsx`; `authRoutes.ts` `avatarUrl` schema | `authRoutes.ts:82` now uses `safeAvatarUrlSchema`; tests expect `javascript:` to get `400`. Client has `isSafeAvatarUrl`; provider still hydrates from `localStorage` (I read lines 1–80; full backend wiring not confirmed). | PARTIAL: text and read verified; full persistence path `UNVERIFIED` |

## B. Other open items (not part of the four)

- **Checks are stale:** the last passing gate results (typecheck, lint, server typecheck, 158 tests) were at 12:55 IST, before Antigravity's 12:57–13:04 edits. They must be rerun against the final tree.
- **Scheduler on serverless:** `schedulerWorker.ts` still uses `setInterval`; not wired to a cron endpoint yet (per Antigravity tracker).
- **YouTube live test:** real transport exists with mocked tests, but no live OAuth/upload (`BLOCKED`, no Google keys).
- **Live signup:** needs Supabase env values; none present.
- **Stripe billing:** not implemented; pricing page keeps honest "no billing active" copy.
- **Migration 14:** file exists locally; remote database state is `UNVERIFIED`.
- **No Freebuff audit report or skill shortlist was found.** Antigravity's `REXORA_SKILL_APPROVAL.md` is the current shortlist. I installed nothing.

## C. Working tree observations at 13:05 IST

- Antigravity is still editing marketing pages (`src/app/(marketing)/page.tsx` at 13:04 IST).
- New from Antigravity since my baseline: 7 `loading.tsx` files, `server/src/__tests__/phase4.hardening.test.ts` (7 tests), migration 14, edits to AI service, IG/FB connectors, auth routes/service, profile files, sidebar/header, marketing components, `LeoiBot`, `ThemeProvider`, skeletons, and security-related server files.
- Preview server is listening on port `4173` (PID 11628) at snapshot time. Port `5173` is free.
- My files preserved: `docs/audits/FREEBUFF_BASELINE_REPORT_2026-12-25.md`, `docs/audits/FREEBUFF_FINDINGS_2026-12-25.md`, `REXORA_MASTER_PROMPT.md`, and my 24 Dec Phase 1 files.

## D. Next step

Wait until Antigravity stops changing the tree. Then rerun, against the latest tree:
`npm run typecheck`, `npm run lint`, `npm --prefix server run typecheck`, `npm --prefix server test` (and report the new suite and test counts). No earlier result will be reused as proof.
