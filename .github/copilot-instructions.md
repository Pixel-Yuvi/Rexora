# Copilot instructions for Rexora

This file points VS Code agents at the rules of this repository. `AGENTS.md` is the source of truth.
Read it before you change code.

## Read first

1. [`AGENTS.md`](../AGENTS.md) — the GRAVITAS golden rule and the 20 permanent engineering rules.
2. [`ARCHITECTURE.md`](../ARCHITECTURE.md) — how the client and the server fit together.
3. [`CONTRIBUTING.md`](../CONTRIBUTING.md) — branch names, commit style and review steps.

## The short version

- **Ground before you edit.** Read the target file, its tests and its callers. Do not act on assumed state.
- **Stay in scope.** Change only the files the task needs.
- **No claim without evidence.** A task is done only when the checks below pass after your last edit, and you have seen the output.
- **Never hide a failure.** Report what failed. Do not skip, weaken or delete a test to get a green result.
- **No fake success.** Do not report an integration, a provider or an API as working until a test proves it. The social connectors throw `501 PROVIDER_TRANSPORT_NOT_IMPLEMENTED` on purpose; keep that behaviour.
- **ECC is mandatory.** The ECC skill collection is installed in `~/.agents/skills` and visible as `.agents/skills`. Consult `ecc-guide`, load the matching ECC `SKILL.md` before editing, and name the ECC skills in your handoff. See [`AGENT_SKILL_POLICY.md`](../AGENT_SKILL_POLICY.md).
- **No secrets in Git.** Use `.env.example` for names and empty values only.
- **Small, named commits.** Use `feat(scope): ...`, `fix(scope): ...`, `docs(scope): ...`.

## Layout

| Path | What it holds |
|---|---|
| `src/` | Next.js 15 app (React 19, TypeScript, Tailwind). |
| `server/src/` | Express API in TypeScript. Routes in `routes/`, controllers in `controllers/`, services in `services/`. |
| `supabase/migrations/` | SQL migrations and row level security policies. |
| `e2e/` | Playwright tests. |
| `docs/` | Architecture, audits, guides and policies. |

## Verify before you say a change is done

Run these from the repository root:

```bash
npm run typecheck          # client, tsc --noEmit
npm run lint               # client, eslint --max-warnings 0
npm --prefix server run typecheck
npm --prefix server test -- --runInBand
```

Run `npm run build` when you touch routing, metadata or server code. Run `npx playwright test` when you touch a page.

The same commands are available as VS Code tasks: **Terminal > Run Task > Rexora: Verify all**.

## Style

- TypeScript strict. No `any` in new code. No `@ts-ignore`.
- Comment only where the reason is not clear from the code.
- Write documentation and commit messages in plain English, short sentences.
