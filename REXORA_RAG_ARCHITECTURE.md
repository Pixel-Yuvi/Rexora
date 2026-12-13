# REXORA — RAG Architecture

**Written:** 2026-12-13
**Code:** `scripts/rag-core.mjs` (index and search), `scripts/rag-mcp.mjs` (MCP server), `scripts/rag-search.mjs` (terminal), `scripts/rag-verify.mjs` (audit), `scripts/rag-watch.mjs` (watcher), `scripts/factory-core.mjs` (verify gate)
**Storage:** `.rag/index.json` and `.rag/state.json`, both local and ignored by Git

---

## 1. Why this design

The project is 1828 tracked files and 74 commits. An agent that guesses at a path costs a round trip and often edits the wrong file. A remote vector service would send project text to a third party and needs a key. This index answers "where is this handled?" with no network, no key and no download.

The trade-off is accepted openly: **it ranks words, not meaning.** It does not parse TypeScript, so a rename still needs a normal search. It is evidence retrieval, not truth. Every conclusion is checked against the file it names.

---

## 2. What is indexed

| Root | Content | Category |
| :-- | :-- | :-- |
| `src/` | React and Next.js application | `source-frontend` |
| `server/src/` | Express API, services, repositories | `source-server` |
| `supabase/` | SQL migrations and policies | `database` |
| `e2e/` and `*.test.ts` | Playwright and Jest evidence | `test` |
| `scripts/` | the local toolchain | `tooling` |
| `planning/` | decision log, tracker, ledgers | `planning` |
| `docs/` | architecture, security, toolchain, reports | `documentation` |
| `.agents/skills/*/SKILL.md` | one file per skill, 547 folders | `skill` |
| root `*.md` | README, policies, submission reports | `root` |

Excluded: `node_modules`, `.next`, `dist`, `build`, `coverage`, `test-results`, `.playwright`, `.rag`, `.org`, `.factory`, the reference repositories (`reference-downloads`, `postiz-app`, `trypost`, `mixpost`, `Socioboard-5.0`, `Gravitas`, `hyperframes`, `motion-canvas`, `evidence`, `_api_trees`, `research`, `assets`, `public`), and files above 400 KB.

Reason for the reference folders: their licences and purposes are not all established, and their size would drown the project's own text.

---

## 3. Secret exclusions

Three layers, each tested by `npm run ai-os:verify`:

1. **Name denylist** — `.env*`, `.npmrc`, `.netrc`, `.pgpass`, `credentials.json`, `secrets.*`, `*.pem`, `*.key`, `*.p12`, `*.pfx`, `*.jks`, `*.keystore`, `id_rsa*`, `id_ed25519*`. Templates such as `.env.example` stay readable because they hold names, not values.
2. **Content denylist** — a file whose text matches a private-key header, an AWS key (`AKIA...`), a GitHub token (`ghp_`, `gho_`, `ghs_`, `ghu_`), an OpenAI-style key (`sk-...`), a Slack token (`xox...`), a full JWT, or `service_role = "<value>"` is skipped and counted in `skippedSecretFiles`.
3. **Read guard** — `get_source_context` refuses a path outside the repository, a denied name, or a file whose text matches the content denylist. Traversal is blocked by resolving the path and comparing it with the repository root.

The indexer is local, so no embedding provider ever sees project text.

---

## 4. Chunk metadata

Each chunk carries:

| Field | Meaning |
| :-- | :-- |
| `path` | repository-relative file |
| `start`, `end` | line range in that file |
| `text` | the 40 lines of the chunk, with 8 lines of overlap |
| `sha` | SHA-256 prefix of the chunk text |
| `fileHash` | SHA-256 prefix of the whole file |
| `category` | one of the nine categories above |
| `indexedAt` | when this chunk was last read from disk |
| index-level `commit`, `repo`, `builtAt` | which commit the index describes |

`sha` is what makes a stale answer visible: if the file changed, the chunk hash changes.

---

## 5. Incremental maintenance

| Event | What happens |
| :-- | :-- |
| A search or tool call | `ensureFresh()` compares file count, newest mtime and total size with `.rag/state.json`. If they differ, it rebuilds before answering |
| One file edited | only that file is read and re-chunked; every other file keeps its chunks and hashes (`reusedFiles`) |
| A file deleted | its chunks are dropped; `removedFiles` counts it |
| `.rag` missing | the first call builds it |
| Large edit or pull | `rag_refresh()` or `npm run rag:refresh` forces a rebuild |
| Continuous work | `npm run rag:watch` rebuilds on file events, with a 5 s poll as a fallback |

Measured this pass: 1093 files and 5897 chunks build in about 0.7 s. A one-file change reads one file and reuses the rest.

The BM25 posting table is rebuilt from all chunks on every rebuild. That is the 0.7 s. Chunk text and hashes are the part that is reused.

---

## 6. Retrieval tools

| Tool | Answers | Filter |
| :-- | :-- | :-- |
| `search_project_knowledge` | where is this handled? | optional `category` |
| `search_codebase` | alias, kept for older instructions | none |
| `get_source_context` | exact current lines from one file | path plus range, read from disk |
| `get_architecture_context` | how the system is put together | `docs/architecture`, `ARCHITECTURE.md`, `DATA_FLOW.md`, `DATABASE_SCHEMA.md`, `PROJECT.md` |
| `search_decisions` | why is it like this? | `planning/`, `docs/toolchain/` |
| `search_security_findings` | has this hole been seen before? | `docs/security`, `docs/audits`, policies |
| `search_skill_instructions` | which skill applies? | `category: skill` |
| `get_test_evidence` | what proves this works? | `e2e/`, `server/src/__tests__/`, `docs/reports/`, verification report |
| `search_previous_agent_work` | did another agent already do this? | root reports, ledgers, tracker, toolchain docs |
| `repo_overview`, `rag_refresh` | index health | — |

Every reply names `path:start-end`, the score, the category, the commit and the chunk hash.

---

## 7. The RAG-first rule

For any task that changes code, the worker retrieves, then reads the file, then plans:

1. requirements → `search_project_knowledge`, `docs/`
2. architecture → `get_architecture_context`
3. source → `search_project_knowledge`, then `get_source_context` on the exact lines
4. decisions and known bugs → `search_decisions`, `search_previous_agent_work`
5. security → `search_security_findings` when the change touches auth, RLS, storage or tokens
6. tests → `get_test_evidence`
7. handoff → list the sources in `knowledgeSources`

A handoff with no `knowledgeSources` is a thin report. The reviewer may reject it.

If the index is unavailable, the agent says so in the handoff and reads the files directly. It never claims a retrieval that did not happen.

**Enforcement status:** the policy is written in `AGENTS.md` sections 9 and 12. `org_handoff` records the sources but does not refuse an empty list, because a docs-only or config-only task may need no retrieval. The factory gate is the hard check: it runs the real commands. Say "policy" where it is a policy.

---

## 8. Known limits

1. Word matching only. Synonyms and concepts need the words that appear in the file.
2. One 40-line window. A symbol defined far from its use needs a second search.
3. No reranking and no embeddings, by design (no download, no key, no external text).
4. The index describes the working tree, not a commit range. `commit` names `HEAD` at build time.
5. Skills are indexed as one `SKILL.md` per folder, not their scripts.
