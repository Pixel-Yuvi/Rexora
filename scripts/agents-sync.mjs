#!/usr/bin/env node
/**
 * Check the kept-agent MCP configs and compact the local agent session stores.
 *
 * Usage:
 *   node scripts/agents-sync.mjs           # check + compact
 *   node scripts/agents-sync.mjs --check   # check only
 *   node scripts/agents-sync.mjs --compact # compact only
 *   node scripts/agents-sync.mjs --json    # machine-readable output
 *
 * The kept agents are OpenCode, Google Antigravity and Freebuff.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOME = os.homedir();

/** The canonical MCP server set. */
const CANONICAL = ['agent-browser', 'gsd', 'context-mode', 'engram'];
/** Servers that must not appear in any kept-agent config. */
const NON_CANONICAL = ['headroom', 'ai-council', 'github-readonly', 'rag'];

/** Kept-agent configs: OpenCode, Google Antigravity and Freebuff. */
const CONFIGS = [
  { file: path.join(HOME, '.agents', 'mcp.json'), container: 'mcpServers' },
  { file: path.join(HOME, '.config', 'opencode', 'opencode.json'), container: 'mcp' },
  { file: path.join(HOME, '.gemini', 'config', 'mcp_config.json'), container: 'mcpServers' },
  { file: path.join(HOME, '.gemini', 'antigravity', 'mcp_config.json'), container: 'mcpServers' },
  { file: path.join(HOME, '.freebuff', 'mcp.json'), container: 'servers' },
  { file: path.join(projectRoot, '.agents', 'mcp_config.json'), container: 'mcpServers' },
  {
    file: path.join(projectRoot, '.agents', 'plugins', 'rexora-engineering', 'mcp_config.json'),
    container: 'mcpServers',
  },
];

const args = process.argv.slice(2);
const doCheck = args.includes('--check');
const doCompact = args.includes('--compact');
const doJson = args.includes('--json');

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
}

function entryHasGsdPin(entry) {
  if (!entry || typeof entry !== 'object') return false;
  let argsList = [];
  if (Array.isArray(entry.command)) argsList = entry.command;
  else if (Array.isArray(entry.args)) argsList = entry.args;
  return argsList.includes('--no-prompts') && argsList.includes('@opengsd/gsd-core@1.20.1');
}

function checkConfig(config) {
  const problems = [];
  if (!fs.existsSync(config.file)) {
    return { ok: false, problems: [`missing ${config.file}`] };
  }
  let data;
  try {
    data = readJson(config.file);
  } catch (error) {
    return { ok: false, problems: [`unparseable ${config.file}: ${error.message}`] };
  }
  const block = data[config.container];
  if (!block || typeof block !== 'object' || Array.isArray(block)) {
    return { ok: false, problems: [`no ${config.container} object in ${config.file}`] };
  }
  for (const name of NON_CANONICAL) {
    if (Object.prototype.hasOwnProperty.call(block, name)) problems.push(`non-canonical server ${name}`);
  }
  const names = Object.keys(block).sort();
  const expected = [...CANONICAL].sort();
  if (JSON.stringify(names) !== JSON.stringify(expected)) {
    problems.push(`server set ${names.join(',')} != ${expected.join(',')}`);
  }
  if (!entryHasGsdPin(block.gsd)) {
    problems.push('gsd is not pinned to @opengsd/gsd-core@1.20.1 with --no-prompts');
  }
  return { ok: problems.length === 0, problems };
}

function checkAll() {
  const rows = [];
  for (const config of CONFIGS) {
    const result = checkConfig(config);
    rows.push({ file: config.file, ok: result.ok, problems: result.problems });
    console.log(`${result.ok ? 'PASS' : 'FAIL'} ${config.file}${result.problems.length ? ' — ' + result.problems.join('; ') : ''}`);
  }
  return rows;
}

// ---------------------------------------------------------------------------
// Compaction of the local agent session stores.
// ---------------------------------------------------------------------------

const STORES = [
  {
    name: 'opencode',
    file: path.join(HOME, '.local', 'share', 'opencode', 'opencode.db'),
    query: 'SELECT id, title, directory, time_created FROM session_v2',
  },
  {
    name: 'antigravity',
    file: path.join(HOME, '.gemini', 'antigravity', 'conversation_summaries.db'),
    query: 'SELECT conversation_id, title, step_count, last_modified_time FROM conversation_summaries',
  },
];

function collectStore(store) {
  if (!fs.existsSync(store.file)) return { name: store.name, rows: [], note: 'database missing' };
  try {
    const db = new DatabaseSync(store.file, { readOnly: true });
    const rows = db.prepare(store.query).all();
    db.close();
    return { name: store.name, rows };
  } catch (error) {
    return { name: store.name, rows: [], note: String(error) };
  }
}

function compact() {
  const sections = [];
  for (const store of STORES) {
    const collected = collectStore(store);
    sections.push(`## ${collected.name}`);
    if (collected.note) {
      sections.push(`- ${collected.note}`);
      continue;
    }
    for (const row of collected.rows) {
      if (store.name === 'opencode') {
        sections.push(`- ${row.id} — ${row.title || '(untitled)'} — ${row.directory || '-'} — ${row.time_created}`);
      } else {
        sections.push(`- ${row.conversation_id} — ${row.title || '(untitled)'} — steps ${row.step_count} — ${row.last_modified_time}`);
      }
    }
  }
  const doc = [
    '# Agent context compaction',
    '',
    'Generated by `node scripts/agents-sync.mjs --compact`.',
    '',
    ...sections,
    '',
  ].join('\n');
  const outPath = path.join(projectRoot, 'planning', 'AGENT_CONTEXT_COMPACT.md');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, doc);
  console.log(`wrote ${outPath}`);
  return outPath;
}

function main() {
  const runCheck = doCheck || (!doCompact && !doJson && args.length === 0);
  const runCompact = doCompact || (!doCheck && !doJson && args.length === 0);
  if (runCheck) {
    const rows = checkAll();
    if (doJson) console.log(JSON.stringify(rows));
    if (doCheck && rows.some((r) => !r.ok)) process.exitCode = 1;
  }
  if (runCompact) {
    compact();
  }
}

main();
