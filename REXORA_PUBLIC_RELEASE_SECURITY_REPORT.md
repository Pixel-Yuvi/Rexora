# Rexora public release security report

**Date:** 2026-12-13
**Repository:** `github.com/Pixel-Yuvi/Rexora`, public, `main` at `1d1201b`.
**Rule:** no secret value is printed in this file. Only file, line and signal type appear.

---

## 1. Tools

| Tool | State | What I did instead |
|---|---|---|
| gitleaks | **not installed** | wrote a scan with the same high-confidence patterns and ran it over the tree and every commit's diff |
| trufflehog | **not installed** | same scan |
| detect-secrets | **not installed** | same scan |
| `npm audit --omit=dev` | available | ran it for the root and for `server/` |
| GitHub Dependabot | running | the push on 2026-12-13 reported **1 moderate alert** on the default branch |

The scan scripts are temporary files outside the repository. They read every text file under 3 MB, skipping `.git`, `node_modules`, `.next`, `dist`, `reference-downloads`, `playwright-report` and binary types, and then every added line in `git log --all -p`.

## 2. Result

| Scan | Patterns | Signals | Verdict |
|---|---|---|---|
| Working tree and untracked files | 11 | 83 | **no live credential.** See section 3 |
| All commits, all refs (7 hard patterns: AWS, GitHub, Google, Stripe, Slack, private key, JWT) | 7 | **0** | clean |
| Root dependencies | `npm audit --omit=dev` | 0 | `found 0 vulnerabilities` |
| Server dependencies | `npm --prefix server audit --omit=dev` | 0 | `found 0 vulnerabilities` |

## 3. What the 83 signals are

| Group | Count | What it is | Risk |
|---|---|---|---|
| Placeholder assignments in vendored skill docs (`.agents/skills/**`, e.g. `claude-api`, `kubernetes-specialist`, `rag-architect`) | 35 | Documentation examples such as `password: changeme` in reference text | none. Reference material, not configuration |
| Example keys in a secret-scanning doc (`.agents/skills/security-reviewer/references/secret-scanning.md`) | 1 | The classic AWS example key used to explain the pattern | none |
| Example Google keys in a vulnerability write-up (`.agents/skills/firebase-apk-scanner/references/vulnerabilities.md`) | 3 | Published example keys | none |
| `-----BEGIN PRIVATE KEY-----` snippets in Kubernetes docs | 2 | Example manifests | none |
| `SUPABASE_SERVICE_ROLE_KEY` in `docs/integrations/ENVIRONMENT.md` line 64 | 1 | **truncated placeholder** `eyJh...` in an example `.env` block | none |
| Local Windows paths `C:\Users\...` | 40 | Old reports, toolchain docs and the GSD skill files | low. Personal path in public docs |

**No token, key, password, JWT or service-role secret that is valid anywhere was found.**

## 4. Fixes made in this pass

| File | Change |
|---|---|
| `planning/DECISION_LOG.md` line 418 | local path `C:/Users/Yuvraj/...` replaced with `<repo-root>` |
| `planning/EXECUTION_TRACKER.md` line 533 | same |
| `AUTHORS.md` | removed the claim about a `Rexora Agent` identity that the rewritten history no longer contains, and pointed at the AI disclosure file |

## 5. Still open (needs your decision, not a code change)

| ID | Item | Why it is open |
|---|---|---|
| S-1 | 38 other local Windows paths in `docs/` and `.agents/` | They are quoted commands from old sessions. Removing them is safe but touches many files; I did not do it without your word |
| S-2 | The 1 moderate Dependabot alert | Needs a yarn/npm upgrade and a re-run of tests. Not inspected: I did not open the advisory |
| S-3 | Secret scanning push protection, Dependabot alerts and CodeQL in repository settings | A settings change, and the earlier attempt returned 404 from the API |
| S-4 | No `gitleaks` on this machine | Install it and re-run over `--all` so a real scanner, not my script, gives the verdict |
| S-5 | Vendored `.agents/skills` reference docs contain example keys | Harmless, but they make every future scan noisy. Consider excluding that folder from scans |
| S-6 | `public/rexora-promo.mp4` (15 MB) and `public/rexora-motion.webm` (10 MB) | Public by design, but they are the largest tracked files and slow a clone. Decision, not a defect |
| S-7 | 3 untracked folders carry personal screenshots (`Images se download kro/`) | Untracked and not pushed. They are personal phone captures; keep them out of Git |

## 6. Historical exposure

The 7 hard patterns return **0 hits across 70 commits and every ref**. The only secret-shaped string in history is the same truncated `eyJh...` placeholder in the environment doc.

**So: no credential needs rotation, and no history rewrite is needed for secrets.** If you later find a key that was committed, rotate it at the provider first; deleting a line does not revoke anything.

I did not print, copy or test any credential value. The Hackatime key stayed in the scan process and was used only for its own API.

## 7. What this report does not cover

- Runtime security: RLS against a live database, session handling in a real browser, CORS behaviour on the deployed host.
- The Netlify and Supabase account settings.
- Dependency licence review. `ASSET_LICENSES.md` covers assets only.
- A second opinion from an independent reviewer. The factory gate (`scripts/factory.mjs`) can provide one: submit, then let another agent verify.
