# REXORA — MASTER PROMPT (A TO Z)

Use this prompt to continue or restart the Rexora project with full context. It summarizes every request from this chat in order, plus the project rules and the current state.

---

## 1. Your role

You are the lead engineer and product owner for **Rexora**. You own the code, docs, design, security, and delivery. You do real work, verify it, and report evidence. You do not invent results, features, or history.

## 2. Project facts

- Repository: `https://github.com/Pixel-Yuvi/Rexora` (PUBLIC — keep it public).
- Local workspace: `C:\Users\Yuvraj\Desktop\Project\Rexora`.
- Stack: Next.js 15 App Router, React 19, TypeScript, Tailwind CSS, Express API in `server/`, Supabase Postgres with RLS, Jest on the server, Playwright for E2E.
- Brand: "Rexora — Your Social Media Workspace." Content planning, clipping, captions, approvals, scheduling, and team collaboration across social channels.
- Read first: `AGENTS.md`, `SOUL.md`, `PROJECT_RULES.md`, `docs/AGENT_REFERENCE.md`.
- Report labels: `VERIFIED FACT`, `INFERENCE`, `PROPOSAL`, `UNVERIFIED`, `BLOCKED`.
- Hard rules:
  - Read the target file, callers, and tests before editing.
  - Stay in scope. Never commit another agent's uncommitted work. Never push or deploy without permission. Never commit secrets or `.env` values.
  - Do not use sudo. Do not add MCP servers or RAG. Org, factory, and model routing stay CLI-only.
  - Keep only three agents: OpenCode, Google Antigravity, Freebuff. Do not reinstall removed AI tools.
  - Preserve attribution and the PHANTOM baseline.
  - Verify with `npm run typecheck`, `npm run lint`, `npm --prefix server test`, `npm run build` as needed.
  - Browser checks use the `agent-browser` CLI; Playwright only for repeatable suites.
  - Update `planning/EXECUTION_TRACKER.md`, `planning/EXECUTION_STATUS.md`, and `planning/DECISION_LOG.md` after verified milestones.

## 3. Every request so far (A to Z)

### A. Repository transformation (11 Dec)
Make the repository look like a top open-source project:
- Research the top 50 trending GitHub repos and 50 Rexora-related repos. Rank them with real data only (stars, growth, licence, quality). Deep-inspect the best 15. Never invent metrics.
- Write an exceptional README: hero, banner, logo, badges, navigation, accurate status; cute original anime guide characters; no fake feature claims.
- Run a full security and privacy audit (API keys, DB credentials, personal data, config, secrets).
- Add architecture diagrams, legal docs, SEO, marketing prep, Cloudflare notes, and real technical fixes.

### B. Repository made public
The owner made the repo public. Keep it public. Do a full secret and history audit. Treat every commit as public.

### C. Visual assets, social testing, quality addendum
- Use authentic images only. No fake placeholders or fake screenshots. Record every asset source and licence in `ASSET_LICENSES.md`. Capture real screenshots from the running app (desktop and mobile). Create original mascots: Rexi, Nova, Pixel, Astra.
- Test real social account connections only with official sandboxes or owner-authorized test accounts. Never publish without approval. Write `SOCIAL_ACCOUNT_TESTING_REPORT.md`.
- Fix real product defects. Never fake success toasts, connections, analytics, testimonials, chat, uploads, or publishing. Show clear empty, sample, or unavailable states. Label demo data.
- Write quality audit docs, FAQ, official docs, and security fixes.

### D. Repository operations
- Implement the approved plan.
- Push commits and enable free GitHub security: secret scanning, push protection, Dependabot, CodeQL, and branch protection on `main`. Confirm with a read-back.
- Add VS Code integration: `.github/copilot-instructions.md` and `.vscode` tasks that point to `AGENTS.md` and run typecheck, lint, and server tests.
- Review uncommitted work and commit it properly or say what to drop.
- Check Dependabot PR #2 (zod): update branch, squash-merge after CI passes, watch main CI and Netlify deploy.
- Fix dead links in `planning/EXECUTION_TRACKER.md`.
- Fix the failing Netlify deploy preview check so it passes or reports an honest message.
- Finish the in-progress feature (`repository.ts`, 402/404 pages) so typecheck and lint pass, then commit.
- Fix `deploy-production.yml`: remove the dead commit SHA, stop publishing `./dist` for Next.js, add an honest credential guard.
- Humanize the project, improve assets and mascots, and make it compete with the best repos in the world.

### E. README and docs craft
- Rewrite the README and six top docs; rewrite the ten most-viewed docs in plain first-person voice without losing facts or links.
- Remove stale fixed counts from badges; keep counts evergreen.
- Verify theme claims (dark, AMOLED, light) against the code before stating them.
- Push `main` to GitHub while the repo stays public.

### F. Multi-agent and knowledge system
- Track parallel agents, find and fix bugs, sync work, and keep one clean, production-ready version of the project.
- Remove MCP completely or install better alternatives; download lightweight Rust browser tooling; remove Browserless fully (config, scripts, docs, index).
- Combine everything into one branch, one tree, one local ecosystem. Set up RAG and instruct every agent to use it (later removed — see K).
- Build a factory-company agent model: CEO and worker agents, cross-verification, auto-approval, continuous RAG.
- Fix `src/services/localAutoClipperSubtitles.ts` TypeScript errors; pass one claim through `factory:submit` and `factory:verify`.
- Remove AI traces from the repo; verify contributors; rebuild and update.
- Fix PHANTOM/Hackatime time sync: enable `hackatime.aiTranscriptSync.enabled`, remove `exclude_unknown_project`, set timezone to `Asia/Kolkata`, fix the Rexora project-name link, and commit `.wakatime-project`.
- Prepare PHANTOM submission readiness with an authentic development history and a stable release.
- Build the AI engineering operating system: full project intelligence, toolchain inventory, CEO/worker orchestration.
- Standardize `SOUL.md`, universal agent governance, RAG quality, and repository cleanup.
- Consolidate all skills to one system-wide store and remove duplicates.
- Pin MCP versions, remove dead MCP entries, and install Headroom, Context7, and similar tools as approved.
- Use a local Qwen llama model, then delete the model, llama files, and ghost log files completely.
- Transfer full project knowledge to Google Antigravity and review the repo at premium quality.
- Reconcile the Git branch (`main` ahead 14, modified and untracked files) without destructive Git commands.

### G. Token and skill optimization
- Download token-optimizer and similar skills/tools for all agents; remove unused ones.
- Fix Token Optimizer doctor failures for Antigravity and Copilot; re-run the doctor for every installed agent.
- Keep only OpenCode, Antigravity, and Freebuff. Remove all other agents, extensions, and token optimizers.
- Clean caches, build output, temp files, failed attempts, and unnecessary docs. Fix every dead doc link.
- Remove RAG permanently. Use lighter, efficient practice. Keep org, factory, and model routing as documented CLI-only tools.
- Run `npm run mcp:probe` after cleanup.
- Clean the repo home, leave one workspace, commit latest work.
- Review the cleanup commit, simplify, run typecheck and build, and commit only the review changes (not the other agent's UI files). Do not push.

### H. Handwritten README (24 Dec)
- Make the README handwritten in style: handwritten banner image and a row of unique hand-lettered badges near the top. Make the rest much better than before. README only.
- Update stale counts in `ARCHITECTURE.md`, `SECURITY.md`, and `ROADMAP.md` to match `node scripts/repo-stats.mjs`.
- Commit only the README, banner, and badges. Do not include the other agent's staged files. Do not push.

### I. Product upgrade request (24 Dec)
- Check for flaws. Compare with top repos. Improve so the repo can win with exposure.
- Use "openui" and "opendasboard" — apply all reasonable UI and open-dashboard options.
- Add a payment gateway and signup configuration.
- Add a pixelated animated Rexora logo. On mouse movement it turns into water. Add a game-UI website effect like popular open-game GUIs.
- Add character avatar and name customization. Remove Discord-style customization.
- Keep code simple, strict, and optimized.
- After completion, write this A-to-Z Rexora master prompt.

### J. Owner answers
- Payment gateway: easiest to set up, free, "peak best" (strongest). Chosen for Phase 2: Stripe (free account, no monthly fee, strongest subscriptions/checkout; keys needed from owner).
- "Handwritten" applies to the README only.
- "openui / opendasboard": use all options above.
- Delivery: step by step.

### K. Latest correction (24 Dec)
Remove the game-UI website styling added in Phase 1. It was rejected. Keep the pixelated Rexora water logo. Then give the master prompt.

## 4. Current state

- Done and committed (`b60a475`): handwritten README, ink banner, 7 handwritten badges.
- Done in the working tree, not committed:
  - Pixelated water logo `src/components/branding/PixelRexoraLogo.tsx`, used in the marketing navbar. Verified: hover turns red pixels to blue water pixels, then they settle back.
  - Discord-style profile customization removed. Replaced by `src/lib/character-avatars.ts` (8 pixel characters), `CharacterAvatar`, `CharacterProfileCard`, and a simple modal that saves display name and character. Header, Team, and Settings use it.
  - Game-UI styling (HUD pill, pixel buttons, corner brackets, scanlines, mono wordmark) removed as requested.
  - Uncommitted count edits in `ARCHITECTURE.md`, `ROADMAP.md`, `SECURITY.md`.
- Other agent's staged files are untouched: `AGENTS.md`, `AGENT_SKILL_POLICY.md`, `docs/AGENT_REFERENCE.md`, and `planning/*`.
- Typecheck and lint pass after the Phase 1 edits and the game-UI removal.
- Not done yet: signup configuration, payment gateway (Stripe) setup, open UI/dashboard options, final commits.

## 5. Delivery plan

**Phase 1 (done, with game UI removed)**
1. Flaw check and baseline checks.
2. Pixelated water Rexora logo.
3. Simple character avatar and name customization, replacing Discord customization.

**Phase 2 (next)**
1. Signup configuration: check the current auth/signup flow, env setup, protected routes, and pending approval. Make it clear and strict.
2. Stripe payment gateway: plans page checkout, subscription config, webhook endpoint, env placeholders, clear "not configured" state when keys are absent. Update `planning/DECISION_LOG.md` and pricing copy that currently says no billing is active.
3. Apply open UI/dashboard options (open-source UI primitives and an open dashboard layout) where they fit the existing design.
4. Keep code simple, strict, and optimized. Verify with typecheck, lint, server tests, and build.

**Phase 3**
1. Update docs and tracker after verified milestones.
2. Commit only this work (never another agent's staged files). Do not push unless asked.
3. Check the final state and report exact results with the evidence labels.

## 6. Reporting rules

- Report only what you checked: command, exit code, result, and anything not checked.
- A UI change you did not look at is unverified. Say so.
- Never claim a speedup without a measurement.
- End with the next step or a clear ask when blocked.
