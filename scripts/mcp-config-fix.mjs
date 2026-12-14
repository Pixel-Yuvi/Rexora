#!/usr/bin/env node
/**
 * Repair the MCP configs on this machine.
 *
 * Three jobs:
 *   1. Drop an entry whose program is not on this machine, so no agent waits on
 *      a server that cannot start. The old entry is backed up first.
 *   2. Replace `C:\Users\<user>\...` placeholders that point at no real folder.
 *   3. Pin the `gsd` server to one version and add it where it is missing, so
 *      every agent runs the same GSD core as the repository.
 *
 * Usage:
 *   node scripts/mcp-config-fix.mjs           # plan only
 *   node scripts/mcp-config-fix.mjs --apply
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const home = os.homedir();
const APPLY = process.argv.includes('--apply');

/** One version for the MCP entry and for `.agents/gsd-core/VERSION`. */
const GSD_VERSION = '1.20.1';
const GSD_ARGS = ['-y', '-p', `@opengsd/gsd-core@${GSD_VERSION}`, 'gsd-mcp-server', '--no-prompts'];

const GSD_SERVER = { command: 'npx', args: GSD_ARGS };

/**
 * A server stays in the config only while its program exists.
 * When it returns, restore the entry from the backup this script writes.
 */
const DEAD_SERVERS = [
  {
    name: 'ai-council',
    program: path.join(home, '.our-free-model', 'mcp-council', 'server.mjs'),
    reason: 'Our Free Model MCP server file is absent',
  },
  {
    name: 'headroom',
    program: path.join(home, '.local', 'bin', 'headroom.EXE'),
    reason: 'the headroom program is not installed',
  },
];

/** Every config that holds a server block, with the name of each block. */
const CONFIGS = [
  { file: path.join(projectRoot, '.mcp.json'), keys: ['mcpServers'], gsd: true },
  { file: path.join(projectRoot, '.cursor', 'mcp.json'), keys: ['mcpServers'], gsd: true },
  { file: path.join(projectRoot, '.vscode', 'mcp.json'), keys: ['servers'], gsd: true },
  {
    file: path.join(projectRoot, '.kiro', 'settings', 'mcp.json'),
    keys: ['mcpServers'],
    gsd: true,
  },
  { file: path.join(projectRoot, '.kilo', 'kilo.json'), keys: ['mcp'], gsd: true },
  { file: path.join(home, '.agents', 'mcp.json'), keys: ['mcpServers'], gsd: false },
  { file: path.join(home, '.cursor', 'mcp.json'), keys: ['mcpServers'], gsd: false },
  { file: path.join(home, '.copilot', 'mcp-config.json'), keys: ['mcpServers'], gsd: false },
  {
    file: path.join(home, '.config', 'kilo', 'kilo.json'),
    keys: ['mcpServers', 'mcp'],
    gsd: false,
  },
  {
    file: path.join(home, '.config', 'opencode', 'opencode.json'),
    keys: ['mcpServers', 'mcp'],
    gsd: false,
  },
  {
    file: path.join(home, '.gemini', 'config', 'mcp_config.json'),
    keys: ['mcpServers'],
    gsd: false,
  },
  { file: path.join(home, '.claude.json'), keys: ['mcpServers'], gsd: false },
  { file: path.join(home, '.freebuff', 'mcp.json'), keys: ['servers'], gsd: false },
];

const backupDir = path.join(
  home,
  '.mcp-backups',
  `mcp-fix-${new Date().toISOString().replace(/[:.]/g, '-')}`,
);
const report = {
  dropped: [],
  pinned: [],
  placeholderFixes: [],
  gsdAdded: [],
  skipped: [],
  errors: [],
};

const realHome = home.replace(/\\/g, '\\\\');
const flatName = (file) => path.relative(home, file).replace(/[\\/:]/g, '_') || 'file.json';

/** The report is a record, not a key store: never copy a keychain reference into it. */
const redact = (value) => {
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, redact(v)]));
  }
  return typeof value === 'string'
    ? value.replace(/freebuff-keychain:[0-9a-f-]+/g, 'freebuff-keychain:<redacted>')
    : value;
};

/** Keep the client's own entry shape: a local array command or a stdio command. */
function shapeEntry(previous, args, command = 'npx') {
  if (previous && Array.isArray(previous.command)) {
    return {
      ...previous,
      type: previous.type || 'local',
      command: [command, ...args],
      enabled: true,
    };
  }
  if (previous && previous.type === 'stdio') {
    return { ...previous, type: 'stdio', command, args };
  }
  if (previous && previous.enabled !== undefined) {
    return { ...previous, command, args, enabled: true };
  }
  return { command, args };
}

for (const config of CONFIGS) {
  if (!fs.existsSync(config.file)) {
    report.skipped.push({ file: config.file, reason: 'missing' });
    continue;
  }

  let raw;
  let data;
  try {
    raw = fs.readFileSync(config.file, 'utf8');
    data = JSON.parse(raw.replace(/^\uFEFF/, ''));
  } catch (error) {
    report.errors.push({ file: config.file, error: String(error) });
    continue;
  }

  const before = JSON.stringify(data);
  let changed = false;

  for (const key of config.keys) {
    const block = data[key];
    if (!block || typeof block !== 'object' || Array.isArray(block)) continue;

    // 1. Drop a server whose program is missing.
    for (const dead of DEAD_SERVERS) {
      if (!block[dead.name]) continue;
      if (fs.existsSync(dead.program)) {
        report.skipped.push({ file: config.file, reason: `${dead.name}: program exists again` });
        continue;
      }
      const previous = block[dead.name];
      delete block[dead.name];
      changed = true;
      report.dropped.push({
        file: config.file,
        key,
        server: dead.name,
        reason: dead.reason,
        previous: redact(previous),
      });
    }

    // 2. One GSD version everywhere.
    if (block.gsd) {
      const current = JSON.stringify(block.gsd);
      const next = shapeEntry(block.gsd, GSD_ARGS);
      if (current !== JSON.stringify(next)) {
        block.gsd = next;
        changed = true;
        report.pinned.push({ file: config.file, key, from: JSON.parse(current).args || null });
      }
    } else if (config.gsd) {
      block.gsd =
        key === 'servers'
          ? { type: 'stdio', command: 'npx', args: GSD_ARGS }
          : key === 'mcp'
            ? { type: 'local', command: ['npx', ...GSD_ARGS], enabled: true }
            : { ...GSD_SERVER };
      changed = true;
      report.gsdAdded.push({ file: config.file, key });
    }
  }

  // 3. The `<user>` placeholder in any path.
  if (raw.includes('<user>')) {
    data = JSON.parse(
      JSON.stringify(data)
        .split('C:\\\\Users\\\\<user>\\\\')
        .join(`C:\\\\Users\\\\${path.basename(home)}\\`),
    );
    changed = true;
    report.placeholderFixes.push({ file: config.file, replacedWith: realHome });
  }

  if (!changed) continue;
  if (JSON.stringify(data) === before && !raw.includes('<user>')) continue;

  if (APPLY) {
    try {
      fs.mkdirSync(backupDir, { recursive: true });
      fs.writeFileSync(path.join(backupDir, flatName(config.file)), raw);
      fs.writeFileSync(config.file, JSON.stringify(data, null, 2) + '\n');
    } catch (error) {
      report.errors.push({ file: config.file, error: String(error) });
    }
  }
}

console.log(`apply: ${APPLY}`);
console.log(`gsd version: ${GSD_VERSION}`);
console.log(`entries dropped (program missing): ${report.dropped.length}`);
for (const item of report.dropped)
  console.log(`  ${item.file} [${item.key}] ${item.server} — ${item.reason}`);
console.log(`gsd entries pinned: ${report.pinned.length}`);
for (const item of report.pinned) console.log(`  ${item.file} [${item.key}]`);
console.log(`gsd entries added: ${report.gsdAdded.length}`);
for (const item of report.gsdAdded) console.log(`  ${item.file} [${item.key}]`);
console.log(`placeholder fixes: ${report.placeholderFixes.length}`);
for (const item of report.placeholderFixes) console.log(`  ${item.file}`);
console.log(`skipped: ${report.skipped.length}`);
for (const item of report.skipped) console.log(`  ${item.file}: ${item.reason}`);
if (report.errors.length) {
  console.log(`errors: ${report.errors.length}`);
  for (const item of report.errors) console.log(`  ${item.file}: ${item.error}`);
  process.exitCode = 1;
}

if (APPLY) {
  report.backupDir = fs.existsSync(backupDir) ? backupDir : null;
  console.log(`backup: ${report.backupDir || '(no file changed)'}`);
  fs.mkdirSync(path.join(projectRoot, 'ai'), { recursive: true });
  fs.writeFileSync(
    path.join(projectRoot, 'ai', 'mcp-config-fix.json'),
    JSON.stringify({ gsdVersion: GSD_VERSION, ...report }, null, 2) + '\n',
  );
}
