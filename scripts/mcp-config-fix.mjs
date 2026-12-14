#!/usr/bin/env node
/**
 * Repair the MCP configs on this machine.
 *
 * Two problems are fixed:
 *   1. `C:\Users\<user>\...` placeholders that point at no real folder.
 *   2. A missing `gsd` server entry in the project configs, so agents can use
 *      the GSD MCP tools (gsd_read_state, gsd_write_state, gsd_invoke_command).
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

const GSD_SERVER = {
  command: 'npx',
  args: ['-y', '-p', '@opengsd/gsd-core', 'gsd-mcp-server', '--no-prompts'],
};

/** Files that may hold the placeholder. */
const PLACEHOLDER_FILES = [
  path.join(projectRoot, '.mcp.json'),
  path.join(projectRoot, '.cursor', 'mcp.json'),
  path.join(home, '.copilot', 'mcp-config.json'),
  path.join(home, '.config', 'kilo', 'kilo.json'),
  path.join(home, '.config', 'opencode', 'opencode.json'),
  path.join(home, '.agents', 'mcp.json'),
  path.join(home, '.gemini', 'config', 'mcp_config.json'),
  path.join(home, '.cursor', 'mcp.json'),
];

/** Project configs that should offer the GSD server. */
const GSD_FILES = [
  { file: path.join(projectRoot, '.mcp.json'), key: 'mcpServers', value: GSD_SERVER },
  { file: path.join(projectRoot, '.cursor', 'mcp.json'), key: 'mcpServers', value: GSD_SERVER },
  {
    file: path.join(projectRoot, '.vscode', 'mcp.json'),
    key: 'servers',
    value: { type: 'stdio', command: 'npx', args: GSD_SERVER.args },
  },
  {
    file: path.join(projectRoot, '.kiro', 'settings', 'mcp.json'),
    key: 'mcpServers',
    value: { ...GSD_SERVER, disabled: false },
  },
  {
    file: path.join(projectRoot, '.kilo', 'kilo.json'),
    key: 'mcp',
    value: { type: 'local', command: [GSD_SERVER.command, ...GSD_SERVER.args], enabled: true },
  },
];

const realHome = home.replace(/\\/g, '\\\\');
const report = { placeholderFixes: [], gsdAdded: [], skipped: [], errors: [] };

for (const file of PLACEHOLDER_FILES) {
  if (!fs.existsSync(file)) {
    report.skipped.push({ file, reason: 'missing' });
    continue;
  }
  try {
    const raw = fs.readFileSync(file, 'utf8');
    if (!raw.includes('<user>')) continue;
    const fixed = raw
      .split('C:\\\\Users\\\\<user>\\\\')
      .join(`C:\\\\Users\\\\${path.basename(home)}\\\\`);
    if (fixed === raw) {
      report.errors.push({ file, error: 'placeholder present but not replaced' });
      continue;
    }
    if (APPLY) fs.writeFileSync(file, fixed);
    report.placeholderFixes.push({ file, replacedWith: realHome });
  } catch (error) {
    report.errors.push({ file, error: String(error) });
  }
}

for (const entry of GSD_FILES) {
  if (!fs.existsSync(entry.file)) {
    report.skipped.push({ file: entry.file, reason: 'missing' });
    continue;
  }
  try {
    const raw = fs.readFileSync(entry.file, 'utf8');
    const data = JSON.parse(raw.replace(/^\uFEFF/, ''));
    const block = data[entry.key];
    if (!block || typeof block !== 'object') {
      report.errors.push({ file: entry.file, error: `no "${entry.key}" object` });
      continue;
    }
    if (block.gsd) {
      report.skipped.push({ file: entry.file, reason: 'gsd already present' });
      continue;
    }
    block.gsd = entry.value;
    if (APPLY) fs.writeFileSync(entry.file, JSON.stringify(data, null, 2) + '\n');
    report.gsdAdded.push({ file: entry.file, key: entry.key });
  } catch (error) {
    report.errors.push({ file: entry.file, error: String(error) });
  }
}

console.log(`apply: ${APPLY}`);
console.log(`placeholder fixes: ${report.placeholderFixes.length}`);
for (const item of report.placeholderFixes)
  console.log(`  ${item.file} -> C:\\Users\\${path.basename(home)}\\`);
console.log(`gsd server added: ${report.gsdAdded.length}`);
for (const item of report.gsdAdded) console.log(`  ${item.file} (${item.key})`);
console.log(`skipped: ${report.skipped.length}`);
for (const item of report.skipped) console.log(`  ${item.file}: ${item.reason}`);
if (report.errors.length) {
  console.log(`errors: ${report.errors.length}`);
  for (const item of report.errors) console.log(`  ${item.file}: ${item.error}`);
  process.exitCode = 1;
}

if (APPLY) {
  fs.mkdirSync(path.join(projectRoot, 'ai'), { recursive: true });
  fs.writeFileSync(
    path.join(projectRoot, 'ai', 'mcp-config-fix.json'),
    JSON.stringify(report, null, 2) + '\n',
  );
}
