#!/usr/bin/env node
/**
 * Repair the MCP configs on this machine.
 *
 * No MCP servers are kept. This script drops every server entry from the
 * kept-agent configs and backs up each changed file first.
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

/** Servers that are kept. Empty: all AI MCP servers were removed. */
const KEPT_SERVERS = [];

/** Every config that holds a server block, with the name of each block.
 * Only the kept agents are listed: OpenCode, Google Antigravity and Freebuff. */
const CONFIGS = [
  { file: path.join(home, '.agents', 'mcp.json'), keys: ['mcpServers'] },
  { file: path.join(home, '.config', 'opencode', 'opencode.json'), keys: ['mcpServers', 'mcp'] },
  { file: path.join(home, '.gemini', 'config', 'mcp_config.json'), keys: ['mcpServers'] },
  { file: path.join(home, '.gemini', 'antigravity', 'mcp_config.json'), keys: ['mcpServers'] },
  { file: path.join(home, '.freebuff', 'mcp.json'), keys: ['servers'] },
];

const backupDir = path.join(
  home,
  '.mcp-backups',
  `mcp-fix-${new Date().toISOString().replace(/[:.]/g, '-')}`,
);
const report = { dropped: [], skipped: [], errors: [] };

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

    for (const name of Object.keys(block)) {
      if (KEPT_SERVERS.includes(name)) continue;
      const previous = block[name];
      delete block[name];
      changed = true;
      report.dropped.push({
        file: config.file,
        key,
        server: name,
        reason: 'removed AI tool; no MCP servers are kept',
        previous: redact(previous),
      });
    }
  }

  if (!changed || JSON.stringify(data) === before) continue;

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
console.log(`kept servers: ${KEPT_SERVERS.length}`);
console.log(`entries dropped: ${report.dropped.length}`);
for (const item of report.dropped)
  console.log(`  ${item.file} [${item.key}] ${item.server} — ${item.reason}`);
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
    JSON.stringify(report, null, 2) + '\n',
  );
}
