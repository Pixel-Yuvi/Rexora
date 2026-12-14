# REXORA — Skill Knowledge Consolidation

**Date:** 2026-12-14
**Status:** `VERIFIED FACT` for the measurements and the links; `UNVERIFIED` for skill loading inside each agent application (see §7).
**Scope:** the skill libraries only. GSD core, hooks, plugins, MCP configs and agent instruction files are not part of this change.

---

## 1. The problem, measured

Skills were installed in six stores. Each agent looked in its own place, so the same skill existed several times, and some copies were older than others.

| Store                       | Used by                              | Skill folders | Apparent size |
| --------------------------- | ------------------------------------ | ------------- | ------------- |
| `<repo>/.agents/skills`     | Antigravity, generic `.agents` tools | 545           | 365 MB        |
| `~/.agents/skills`          | generic `.agents` tools, Freebuff    | 928           | 380 MB        |
| `~/.claude/skills`          | Claude Code, Freebuff                | 925           | 380 MB        |
| `~/.config/opencode/skills` | OpenCode                             | 110           | 2.8 MB        |
| `~/.kiro/skills`            | Kiro                                 | 41            | 324 KB        |
| `~/.gemini/skills`          | Gemini CLI, Antigravity              | 5             | 207 KB        |

Two more problems came with this:

1. **292 skill files were tracked in the public GitHub repository** (`.agents/skills/**`), so public clones carried other projects' skills.
2. **The agent homes did not hold copies.** `scripts/setup-agents.ps1` had created one junction per skill, so `~/.claude/skills` and `~/.agents/skills` pointed at the folders inside the repository. Deleting the repository copy would break every agent home. This was measured in §5.

Before the change, the counts differed per store, so agents could not agree on which version of a skill they had. `npm run skills:consolidate` reported **221 skills with a different `SKILL.md` between stores**, and for **73 GSD skills the OpenCode copy was newer** than the copy every other agent read.

---

## 2. The decision

**One store per machine: `C:\Users\Yuvraj\.agents\skills`.**
Every other agent location is one directory junction to it.

- `~/.claude/skills` → `~/.agents/skills`
- `~/.config/opencode/skills` → `~/.agents/skills`
- `~/.gemini/skills` → `~/.agents/skills`
- `~/.kiro/skills` → `~/.agents/skills`
- `<repo>/.agents/skills` → `~/.agents/skills`

An agent still finds skills at the path it expects. There is one copy of each skill, and a skill update reaches every agent at once.

The store lives outside the repository because skills are shared tooling, not Rexora source.

---

## 3. What changed

| Change                         | Detail                                                                                                                          |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| One store                      | 967 skill folders, 383 MB, 8905 files in `~/.agents/skills`                                                                     |
| Merged                         | 37 skills existed in only one store and were copied in                                                                          |
| Upgraded                       | 73 skills were replaced by a newer version from another store                                                                   |
| Deduplicated version conflicts | 221 name collisions resolved: the newest `SKILL.md` kept, 148 older copies dropped                                              |
| Junctions                      | 5 stores replaced by one junction each; 0 per-skill junctions remain                                                            |
| Repository                     | 292 skill files removed from Git tracking; the folder is now ignored                                                            |
| Old setup scripts              | `scripts/setup-agents.ps1` and `scripts/setup-agents.sh` no longer create per-skill junctions; they call the consolidation tool |
| New tools                      | `scripts/skills-consolidate.mjs` (plan / apply), `scripts/skills-repair-store.mjs` (rebuild from backup)                        |

New npm scripts:

```
npm run skills:consolidate          # show the plan, change nothing
npm run skills:consolidate:apply    # consolidate, then refresh the junctions
```

`.gitignore` now ignores all of `.agents/skills/`. The four earlier exceptions
(`gravitas`, `bang-motion`, `ui-ux-pro-max`, `readme-craft`) are removed: those skills
live in the shared store like every other skill, and their files stay readable on disk.

---

## 4. Verification

```
npm run skills:consolidate        -> canonical 967 skills; 0 stores left to merge
ls -1 ~/.claude/skills | wc -l    -> 967
ls -1 ~/.config/opencode/skills   -> 967
ls -1 ~/.gemini/skills            -> 967
ls -1 ~/.kiro/skills              -> 967
ls -1 .agents/skills              -> 967
pwd -P in each folder             -> C:/Users/Yuvraj/.agents/skills
head .agents/skills/agent-browser/SKILL.md                 -> file reads through the project link
head ~/.config/opencode/skills/gsd-next/SKILL.md           -> file reads through the OpenCode link
du -sh .agents                    -> 17 MB (was 398 MB)
npm run rag:refresh               -> index rebuilt, 1536 files indexed
npm run rag:search -- "opengame trailer montage plan"
                                  -> top hit .agents/skills/opengame-montage-plan/SKILL.md
npm run rag:eval                  -> recall@5 25/30 (83.3%), abstain 6/6, false answers 0/6
npm run ai-os:verify              -> 32 pass, 0 fail
npm run rag:verify                -> 18 pass, 0 fail, 0 skip
npm run lint                      -> exit 0
```

`npm run rag:eval` recall is unchanged from before the consolidation. The five known misses
(q02, q03, q07, q15, q27) are still the same five, so the skill merge did not disturb retrieval.

RAG indexes one file per skill (`.agents/skills/*/SKILL.md`), so the merged store costs the index
one chunk per skill and not the whole 383 MB. `scripts/rag-core.mjs` limits that root with
`only: /^skill\.md$/i`.

---

## 5. The failure that happened, and the fix

The first `--apply` run made a wrong assumption. It treated each folder in the canonical store as
a real copy. In fact those folders were **junctions into the project store**. The run deleted the
project store, and 963 skill folders in the canonical store became links to deleted folders. The
store dropped from 380 MB to 4 MB.

No data was lost, because the tool wrote a full backup before it touched anything:

```
C:\Users\Yuvraj\AppData\Local\Temp\rexora-skills-backup-2026-12-14T04-20-53
```

Fixes applied:

1. `skills-consolidate.mjs` now copies with `dereference: true`, so a link is copied as its content.
2. `scripts/skills-repair-store.mjs` rebuilds the canonical store from a backup, choosing the copy
   with the most content and the newest `SKILL.md`.
3. The repair wrote 964 skills (383 MB, 8905 files) and the consolidation created the junctions
   with no errors.

The junction command also failed on the first run, because the tool passed quoted paths to
`mklink` and Node added its own quotes. It now passes raw paths.

**Rollback:** the backup folder above holds the six original stores. Copy a folder back to its
path and delete the junction first. Keep the backup until you have opened each agent once.

---

## 6. Honest accounting of the space

The apparent total before was about 749 MB across the stores. The real disk saving is **small**,
because most of those folders were junctions to one shared copy, not separate copies. The gain is
in structure, not in megabytes:

- one copy of each skill, and one version of each skill;
- 5 junctions instead of roughly 900 per-skill junctions;
- 292 skill files out of the public repository;
- a skill update now reaches every agent without a re-install.

---

## 7. Not verified

- `UNVERIFIED`: that Freebuff, Antigravity, Claude Code, OpenCode, Gemini CLI and Kiro now list
  the merged skills in their own user interface. I verified the paths, the link targets and the
  files behind them; I did not open each application. Open each agent once and confirm that a
  skill it used before still appears.
- `UNVERIFIED`: the ~/.gemini/config/skills.json registration that the old setup script wrote.
  The old script also registered directories in that file. The new script does not write it,
  because the `~/.gemini/skills` junction already covers the path. If Antigravity reads only its
  config file, that file needs one entry pointing at `~/.agents/skills`.
- `BLOCKED`: none.

---

## 8. Repeat on a new machine

```
git clone https://github.com/Pixel-Yuvi/Rexora && cd Rexora
npm install
npm run skills:consolidate          # plan
npm run skills:consolidate:apply    # one store, then the junctions
```

Use `REXORA_SKILL_HOME` to choose a different canonical path.
