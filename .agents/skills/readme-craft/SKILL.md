---
name: readme-craft
description: Write and review a repository README so a stranger understands the project in ten seconds, sees real evidence, and trusts the status table. Use when asked to write, rewrite, shorten or review a README, add badges or screenshots to it, or make a repository page look like the work of a careful maintainer.
metadata:
  tags: readme, documentation, github, writing, badges, screenshots
---

# readme-craft

A README is not a brochure. It is the first thing a stranger reads, and the
only page that must answer four questions before they scroll twice:

1. What is this?
2. Does it run right now?
3. How do I see it?
4. What is missing?

If the page fails any of the four, the rest does not matter.

## Sources this skill follows

Rules only, no copied text:

- [Standard Readme](https://github.com/RichardLitt/standard-readme) (MIT) for section order and badge placement.
- [GitHub: About READMEs](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes) for the rendering limits and the 10-second job.
- [awesome-readme](https://github.com/matiassingers/awesome-readme) for what strong project pages have in common.

When this skill and a source disagree, the honesty rules below win.

## The ten-second pass

Read the first screen as a stranger. You must be able to say, out loud:

- the product in one sentence;
- the one command or link that runs it;
- whether the numbers shown are live or sample.

Any word that hides a gap ("enterprise-grade", "blazing", "seamless") fails
this pass. Replace it with the noun and the number.

## Section order

1. Name, one-line description, logo.
2. Badges. Short row, only real ones.
3. One paragraph: what it is, who it is for, why it exists.
4. Run it: the shortest path to a working screen.
5. Status: what works, what is partly built, what is not there. A short table.
6. Screenshots: real captures, alt text, no mockups.
7. Numbers, each traceable to a command.
8. Architecture: one diagram, one paragraph.
9. How it was built: dates, phases, what broke.
10. Known issues, then what is next.
11. Docs links, licence, one line about the people.

Nothing above the "Run it" section may need a second screen to explain.

## Badges

- Every badge must point at something that can be checked: a workflow file, a
  package version in the lockfile, a count a script prints.
- No badge for a claim nobody verifies: "100% secure", "production ready",
  "loved by developers".
- A badge never carries a count. "112 passing" is wrong on the next commit. Badges name a tool or a workflow; counts live in a table with the command that prints them.
- Keep the row to one line on a laptop. Five to eight is enough.

## Screenshots

- Capture the real build, not a design file and not a generated image.
- One desktop capture per main screen, one mobile capture to show the layout
  holds. State the viewport size in the caption.
- Alt text describes the content of the screen, not the file name.
- WebP, width 1280 or 1440, under 120 kB per image.
- If the product shows sample data, the capture must show the on-screen badge
  that says so. Crop nothing that hides it.

## Status table

Three states, no more:

| State | Means |
|---|---|
| Works | Someone ran it here and it worked. |
| Built, not proven | The code exists, the call was never made, or no credentials exist. Say what is blocked. |
| Not there | No code, no plan claimed as done. |

A feature moves to "Works" only with evidence from this repository: a test name,
a capture, or a command output.

## Numbers

Every number gets a command next to it, or a script that prints it. Keep one
script (`scripts/repo-stats.mjs` here) and paste its output. When the code
changes, re-run it. A number with no source is a lie with good manners.

## Voice

- First person for the author, third person for the product.
- Sentence case headings. No emoji in headings or tables.
- Short sentences. One idea each. Read aloud once.
- No rhetorical questions, no "imagine if", no "in today's fast-paced world".
- Dates as `2026-12-12`, not "recently".
- Say "I" when it is a decision you made, and "the tests" when it is evidence.

## Banned words

seamless, effortless, empower, unlock, delve, revolutionize, cutting-edge,
state-of-the-art, robust, leverage, elevate, harness, game-changing,
next-generation, best-in-class, world-class, holistic, synergy, paradigm.

Also banned: "simply", "just", "obviously", and any sentence that starts with
"Whether you are".

## Review checklist

Before shipping a README change, confirm:

- [ ] The first screen names the product, the run command and the data state.
- [ ] Every badge resolves to a file or a printed count.
- [ ] Every image path exists, has alt text, and is under the size limit.
- [ ] Every number came from `node scripts/repo-stats.mjs` in this session.
- [ ] The status table matches `REXORA_BUG_FIX_TRACKER.md` and `ROADMAP.md`.
- [ ] No banned word remains. Search for each.
- [ ] The links resolve: docs index, licence, security, support.
- [ ] Rendering checked at 1280 px wide; tables do not overflow.
- [ ] One pass read aloud, with no claim you cannot point at.

## This repository's commands

```bash
node scripts/repo-stats.mjs     # the numbers the README quotes
npm run lint                    # eslint, zero warnings
npm run typecheck               # client types
npm --prefix server run typecheck
npm --prefix server test        # 17 suites
npm run build                   # production build
```

## Failure modes to catch

- A README that grew by addition: five sections say the same thing. Cut.
- A status table where everything says "Completed". Check it against the code.
- A "demo" link that no longer loads. Test it, or say it is down.
- Screenshots older than the last design change. Re-capture.
- The author missing. A project with no name behind it reads like a template.
