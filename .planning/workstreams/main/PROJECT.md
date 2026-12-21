# Rexora, project notes

This is the short version of what Rexora is and how the code is organised. It is written for someone who has just opened the repository.

## What it is

Rexora is a workspace for small teams who publish on social media. It holds the calendar, the composer, the media library, the approvals, the reports and the chat in one place. Two tools run inside the browser: a video clipper and a voice studio. Their source files never leave the device.

It is built by one person, in public, with help from local automation. It is proprietary: the source is readable, but no copy or redistribution rights are granted. The licence is at the bottom of [README.md](../../../README.md#licence).

## Who it is for

Solo creators and small agencies that publish on more than one channel and need a second pair of eyes before a post goes out. Not for large media companies, not for people who want a growth bot.

## The rules the code follows

1. **Tenant first.** A workspace is the boundary. Express checks the role, and Postgres row-level security checks it again. A workspace id in a header is never trusted on its own.
2. **No fake success.** If an outside call was not made, the API returns an error. Publishing returns `501` today rather than a made-up video id.
3. **Sample data is labelled.** The demo workspace carries a badge. Screens with no data show an empty state, not invented numbers.
4. **On-device media.** The clipper and the voice studio use WebCodecs and the Web Audio API. Nothing is uploaded unless the user saves an export.
5. **Secrets stay on the server.** Social tokens are encrypted with AES-256-GCM. The service-role key is never sent to a browser.
6. **Evidence before a claim.** A feature counts as done when a test, a capture or a command output shows it working. The trackers in `planning/` are the record.

## Where things live

| Path | What is in it |
|---|---|
| `src/app` | Next.js App Router routes. 18 workspace screens, the login and callback routes, and `/api/[[...slug]]` |
| `src/features` | One folder per screen area: overview, content, creative, team, settings and the rest |
| `src/components` | Shared UI, layout and the error page |
| `src/lib` | Tokens, motion helpers, utilities |
| `server/src` | Express API: 14 route files, 13 controllers, services, middlewares, scheduler |
| `supabase/migrations` | 10 SQL migrations, 24 tables, row-level security policies |
| `e2e` | Playwright specs, desktop and mobile projects |
| `docs` | 182 pages: user guides, architecture, audits, reports |
| `planning` | Decision log, execution tracker, ground-state prompts |
| `scripts` | Local helpers, including `repo-stats.mjs`, which prints the counts in the README |

## Current state, in one paragraph

The interface, the API, the schema and the local studio tools are built and tested: 112 server tests in 17 suites, 9 browser specs, a clean typecheck and a clean build. The parts that talk to the outside world are not: the three social connectors stop before the HTTP call, sign-in needs a Supabase project, and the 2FA and account-deletion records are still in memory. Everything unproven is listed in [planning/EXECUTION_TRACKER.md](../../../planning/EXECUTION_TRACKER.md) and [ROADMAP.md](../../../ROADMAP.md).

## Reading order for a new contributor

1. [README.md](../../../README.md), then [ARCHITECTURE.md](../../../ARCHITECTURE.md).
2. [LOCAL_DEVELOPMENT.md](../../../LOCAL_DEVELOPMENT.md) to get it running.
3. [CONTRIBUTING.md](../../../CONTRIBUTING.md) for the rules and the checks.
4. [planning/DECISION_LOG.md](../../../planning/DECISION_LOG.md) to see why things are the way they are.

## History

51 commits between 2026-11-09 and 2026-12-12. The phases, the mistakes and the fixes are in section 13 of [planning/EXECUTION_TRACKER.md](../../../planning/EXECUTION_TRACKER.md).
