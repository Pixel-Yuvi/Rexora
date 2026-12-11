# REXORA — GitHub Private Repository Readiness Report

**Audit Date:** 2026-12-08  
**Repository Root:** `C:\Users\Yuvraj\Desktop\Project\Rexora` (`main` @ `b12c4f8`)  
**Policy Constraint:** Zero external GitHub visibility, remote, collaborator, or permission changes were executed in this audit (explicit user collaborator list & auth required).

---

## 1. Observed GitHub & Local Git State

| Dimension | Exact Verified Observation | Current Status |
| :--- | :--- | :--- |
| **Local Git Root & Branch** | `C:/Users/Yuvraj/Desktop/Project/Rexora` on branch `main`, HEAD `b12c4f8` (`2026-11-10`) | **VERIFIED AND WORKING** |
| **Configured Git Remote (`git remote -v`)** | **Empty** — No `origin` remote is currently attached to this local clone | **MISSING** |
| **GitHub CLI (`gh`) Auth State** | Installed at `C:\Program Files\GitHub CLI\gh.EXE`; `gh auth status` exits `1` (*"You are not logged into any GitHub hosts"*) | **CONFIGURED — NOT AUTHENTICATED** |
| **Environment Token (`$GITHUB_TOKEN`)** | Unset locally; `gh repo view` exits `4`; `.agents/plugins/rexora-engineering` `github-readonly` MCP is unauthenticated | **CONFIGURED — NOT AUTHENTICATED** |
| **Associated Netlify GitHub Identity** | Read-only `netlify_netlify` (`get-user`) shows Netlify account linked to GitHub handle `CoderBuddy-ops` | Verified *(via Netlify metadata)* |
| **Local Repo Size & Working Tree Bloat** | `857` dirty items (`123` staged, `172` unstaged, `571` untracked); `~4.38 GB` on disk (`reference-downloads/` `~2.41 GB`, `.next/` `~609 MB`, `node_modules/`, `.agents/`, `public/ffmpeg/ffmpeg-core.wasm` `32.2 MB`, `public/rexora-promo.mp4` `15 MB`, loose clones) | **BLOCKED** *(Cannot push cleanly before hygiene cleanup)* |

---

## 2. Pre-Push Hygiene Requirements (Mandatory Before Creating/Pushing Remote)

1. **Authenticate GitHub CLI Interactively (`gh auth login`):**
   - Run `gh auth login` (HTTPS + browser OAuth on your personal account, e.g. `CoderBuddy-ops`) with only minimal `repo` and `read:org` scopes. Never commit tokens into `.env` or `.mcp.json`.
2. **Exclude Reference Downloads, Cache & Heavy Artifacts in `.gitignore` Before Staging:**
   - Ensure `reference-downloads/`, `Gravitas/`, `postiz-app/`, `mixpost/`, `trypost/`, `Socioboard-5.0/`, `hyperframes/`, `motion-canvas/`, `bang-motion/`, `bang_motion/`, `_api_trees/`, `.next/`, `dist/`, `.netlify/`, `playwright-report/`, `test-results/`, and large scratch media (`rexora-motion.webm`, etc.) are cleanly ignored or excluded so you do **not** push gigabytes of third-party reference repos (including AGPL/GPL benchmark directories) into your private Rexora repository.
3. **Commit Pending Work in Clean Scoped Batches:**
   - Review the `123` already-staged files (`git diff --cached --stat`) and unstage extraneous benchmark clones before creating scoped conventional commits (`chore(hygiene): ...`, `feat(auth): ...`, `feat(phase-b): ...`, `feat(phase-c): ...`).
4. **Secret Scan Verification Before `git push`:**
   - Confirm zero `.env`, `forwardKey`, Supabase `service_role` keys, or plaintext OAuth client secrets appear in tracked history (`git grep` / pre-push review).

---

## 3. Private Repository Visibility & Collaborator Access Control Model

Once authenticated with `gh auth login`, create a strictly private repository and disable public forks/access:

- **Visibility:** `private` (`gh repo create <owner>/rexora --private --source=.` or `gh repo edit <owner>/<repo> --visibility private`).
- **Branch Protection (`main`):** Require pull requests (at least 1 approval), require status checks (`typecheck`, `eslint --max-warnings 0`, `jest`, `build`), disallow force pushes, and disable bypass for non-owners if working with a team.

### Recommended Collaborator Permission Tiers

| Collaborator Group | Recommended GitHub Role | Exact Access & Privileges | When to Assign |
| :--- | :---: | :--- | :--- |
| **External Reviewer / Designer / Client Demo Observer / Friend Testing UI** | **Read** *(Triage/Read)* | Pull/clone source, view issues & PRs, run locally; **cannot** push commits, merge PRs, or edit repo settings/secrets. | Friends or external stakeholders who only inspect code or file issues. |
| **Trusted Active Co-Developer (Friend Writing Features/PRs)** | **Write** | Create feature branches, push to non-protected branches, open & review PRs; blocked from pushing directly to protected `main` or accessing Netlify/Supabase production deploy keys unless explicitly granted. | Collaborators actively writing PRs against `feature/*` branches for your review before merge. |
| **Repository Owner Only (`Yuvraj Verma` / Principal Maintainer)** | **Admin** | Full settings, visibility, collaborator invites/removals, secret management, branch protection overrides, and deletion authority. Keep strictly limited to yourself (avoid sharing `Admin` casually). | **Owner / Principal maintainer only.** |

---

## 4. Exact Operator Participation Needed

No external GitHub action was taken per Section 7 & 10 rules. When ready:
1. Run `gh auth login` interactively on your machine.
2. Confirm the exact GitHub repository target (`owner/repo`), whether to keep it single-repo private under your account, and provide your explicit list of approved GitHub usernames paired with their exact role (`Read` or `Write`).
3. Confirm `.gitignore` exclusions for `reference-downloads/` and loose clones before committing and pushing.
