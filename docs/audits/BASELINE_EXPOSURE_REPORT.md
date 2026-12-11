# REXORA — Baseline Exposure Report

**Date:** 2026-12-11
**Repository:** `github.com/Pixel-Yuvi/Rexora` — **PUBLIC** (re-verified with an anonymous GitHub API call)
**Scope:** every tracked file, all 27 commits, all refs, tags, working tree, staged and untracked files.

This report records what was exposed, what was removed, and what cannot be removed without a history rewrite. No secret value appears in this document.

---

## 1. Visibility

| Check | Result |
|---|---|
| `GET /repos/Pixel-Yuvi/Rexora` without auth | `visibility: public` |
| Repository page over HTTPS | `200` |
| Raw `README.md` over HTTPS | `200` |
| Stars at time of check | 1 |
| Last push | 2026-12-09T04:28:27Z |

The owner confirmed public visibility is intentional. This work keeps the repository public.

## 2. Exposure found and removed

| ID | Exposure | Location | Severity | Action taken |
|---|---|---|---|---|
| E1 | 19 personal phone screenshots (Instagram, Gallery, Chrome) | `Images se download kro/` | High | Untracked from Git, kept on disk, path added to `.gitignore` |
| E2 | Owner's full name, personal Gmail address, and the path of a local Netlify auth-token file | `docs/toolchain/REXORA_TOOLCHAIN_AND_AGENTS_STATUS.md` | High | Replaced with neutral placeholders |
| E3 | 149 local Windows paths (`C:\Users\<owner>\...`) and 129 `file:///C:/...` links | `.mcp.json`, `.cursor/mcp.json`, 30+ docs | High | Replaced with `<user>` or relative links |
| E4 | Owner name and email inside demo and test data that ships to browsers | `AuthProvider.tsx`, `authService.ts`, tests, mocks | Medium | Neutral demo identity (`owner@example.com`, `Demo Owner`) |
| E5 | Live Supabase project reference used as a runtime fallback | `next.config.mjs` + 14 docs | Medium | Removed from the build; docs use `your-project-ref` |
| E6 | Netlify site ID and deploy IDs in reports | 15 docs | Informational | Replaced. Netlify itself injects the site ID into the public page HTML, so this was never a secret |
| E7 | Internal operations detail (subagent IDs, task IDs, deploy logs, token file paths) | `docs/toolchain/`, `docs/reports/milestones/` | Medium | Sanitised |
| E8 | Competitor UI screenshots and scraped research with unclear rights | `design/references/`, `research/`, `design/screenshots/` | Medium | Untracked from Git, kept on disk, recorded in `ASSET_LICENSES.md` |
| E9 | Two other people's personal Gmail addresses in demo data | `src/mocks/team.ts` | Medium | Replaced with `teammate.*@example.com` |

Totals: **114 files changed**, `81` files removed from the index, `19` personal images and `7` reference screenshots still on disk but no longer published.

## 3. Credential scan results

Tools run in this session on the real repository:

| Tool | Version | Scope | Result |
|---|---|---|---|
| gitleaks `detect` | 8.30.1 | working tree, 27 commits, 24.4 MB | 7 findings, **0 real credentials** |
| gitleaks `git --all` | 8.30.1 | every ref, full history | same 7 findings, **0 real credentials** |
| detect-secrets | 1.5.0 | `src`, `server`, `docs`, `supabase`, `scripts`, `.github`, root Markdown | 7 files, **0 real credentials** |
| `npm audit` (root) | npm 10 | production dependencies | 0 vulnerabilities |
| `npm audit` (server) | npm 10 | production dependencies | 1 high: `zod < 4.6.6` |

### Classification of every finding

| Finding | File | Type | Valid credential? | Reason |
|---|---|---|---|---|
| 1 | `server/.env.example` | Placeholder encryption key | No | Documented sample value, now replaced with `<generate-64-hex-chars-never-commit-a-real-key>` |
| 2 | `ENVIRONMENT.md` | Placeholder encryption key | No | Documentation sample, same value |
| 3–7 | `.agents/gsd-file-manifest.json` | SHA-256 file hashes | No | File digests that match a generic API-key pattern |

No API key, OAuth secret, database password, private key, JWT signing secret or service-role key exists in the tree or in the history. **No credential rotation is required on the evidence available.** If you know that a key was ever pasted outside Git, rotate it anyway.

### Still open

| ID | Issue | Severity | Note |
|---|---|---|---|
| D1 | `zod < 4.6.6` memory exhaustion (GHSA-mrhx-c7xc-m3w5) | High | Fix needs a breaking upgrade to zod 4. Not applied without approval. |
| D2 | `TOKEN_ENCRYPTION_KEY` development default lives in `server/src/config/env.ts` | Informational | Production refuses to start with it. Kept so local runs work. |

## 4. What Git history still contains

The cleanup above changes the **current** tree. The 19 personal screenshots and the pre-sanitised documents remain reachable in commits up to `ee5f87d`.

Removal from history needs a rewrite. The procedure is written in
[`GIT_HISTORY_REWRITE_PROCEDURE.md`](./GIT_HISTORY_REWRITE_PROCEDURE.md) and **has not been run**.

## 5. Repository settings at baseline

| Setting | State |
|---|---|
| Secret scanning | disabled |
| Secret scanning push protection | disabled |
| Dependabot alerts / security updates | disabled |
| CodeQL code scanning | not configured |
| Branch protection on `main` | none |
| Default workflow token permissions | `read` (good) |
| Third-party Actions | pinned to commit SHAs (good) |
