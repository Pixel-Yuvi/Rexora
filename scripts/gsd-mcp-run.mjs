#!/usr/bin/env node
/**
 * Run GSD MCP calls in one server session.
 *
 * Starting `npx @opengsd/gsd-core gsd-mcp-server` takes about two seconds, so
 * this runner keeps one session open and runs a list of calls. Use it to check
 * the three GSD MCP tools and to read the project state through them.
 *
 * Usage:
 *   node scripts/gsd-mcp-run.mjs --plan          # the standard read-only check
 *   node scripts/gsd-mcp-run.mjs --family intel
 *   node scripts/gsd-mcp-run.mjs --call gsd_read_state '{"path":".planning/STATE.md"}'
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);

const families = [
  'intel',
  'audit-open',
  'audit-uat',
  'graphify',
  'claude-orchestration',
  'scan-sessions',
  'refactor',
  'extract-messages',
  'generate-claude-md',
  'generate-claude-profile',
  'generate-dev-preferences',
  'profile-questionnaire',
  'profile-sample',
  'write-profile',
];

function buildCalls() {
  if (argv.includes('--plan')) {
    return [
      { name: 'gsd_read_state', arguments: { path: '.planning/STATE.md' }, label: 'read STATE.md' },
      {
        name: 'gsd_read_state',
        arguments: { path: '.planning/ROADMAP.md' },
        label: 'read ROADMAP.md',
      },
      {
        name: 'gsd_write_state',
        arguments: { path: '.planning/.mcp-write-check.md', content: 'write check\n' },
        label: 'write a scratch state file',
      },
      {
        name: 'gsd_read_state',
        arguments: { path: '.planning/.mcp-write-check.md' },
        label: 'read the scratch file back',
      },
      { name: 'gsd_invoke_command', arguments: { family: 'intel' }, label: 'invoke family intel' },
    ];
  }
  const familyIndex = argv.indexOf('--family');
  if (familyIndex >= 0) {
    const family = argv[familyIndex + 1];
    const rest = argv[familyIndex + 2];
    return [
      {
        name: 'gsd_invoke_command',
        arguments: { family, ...(rest ? { subcommand: rest } : {}), args: [] },
        label: `invoke family ${family}`,
      },
    ];
  }
  const writeIndex = argv.indexOf('--write');
  if (writeIndex >= 0) {
    const statePath = argv[writeIndex + 1];
    const contentFile = argv[argv.indexOf('--content') + 1];
    const content = fs.readFileSync(contentFile, 'utf8');
    return [
      {
        name: 'gsd_write_state',
        arguments: { path: statePath, content },
        label: `write ${statePath}`,
      },
      { name: 'gsd_read_state', arguments: { path: statePath }, label: `read ${statePath} back` },
    ];
  }
  const callIndex = argv.indexOf('--call');
  if (callIndex >= 0) {
    return [
      {
        name: argv[callIndex + 1],
        arguments: JSON.parse(argv[callIndex + 2] || '{}'),
        label: 'custom call',
      },
    ];
  }
  return [
    { name: 'gsd_read_state', arguments: { path: '.planning/STATE.md' }, label: 'read STATE.md' },
  ];
}

const calls = buildCalls();

const child = spawn(
  'npx',
  ['-y', '-p', '@opengsd/gsd-core@1.20.1', 'gsd-mcp-server', '--no-prompts'],
  {
    cwd: projectRoot,
    stdio: ['pipe', 'pipe', 'pipe'],
    shell: process.platform === 'win32',
  },
);

let buffer = '';
let stderr = '';
const pending = new Map();
let nextId = 1;

child.stderr.on('data', (chunk) => {
  stderr += chunk.toString();
});

child.stdout.on('data', (chunk) => {
  buffer += chunk.toString();
  let index;
  while ((index = buffer.indexOf('\n')) >= 0) {
    const line = buffer.slice(0, index).trim();
    buffer = buffer.slice(index + 1);
    if (!line.startsWith('{')) continue;
    let message;
    try {
      message = JSON.parse(line);
    } catch {
      continue;
    }
    const waiter = message.id !== undefined ? pending.get(message.id) : null;
    if (!waiter) continue;
    pending.delete(message.id);
    if (message.error) waiter.reject(new Error(JSON.stringify(message.error)));
    else waiter.resolve(message.result);
  }
});

function send(method, params) {
  const id = nextId++;
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
  });
}

function textOf(result) {
  if (!result) return '';
  if (Array.isArray(result.content)) {
    return result.content.map((part) => part.text || '').join('\n');
  }
  return JSON.stringify(result);
}

const timer = setTimeout(() => {
  console.error('timeout');
  child.kill();
  process.exit(1);
}, 120000);

(async () => {
  try {
    const init = await send('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'rexora-gsd-runner', version: '1.0.0' },
    });
    child.stdin.write(
      JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n',
    );
    console.log(`server: ${init.serverInfo?.name} ${init.serverInfo?.version}`);

    for (const call of calls) {
      const started = Date.now();
      try {
        const result = await send('tools/call', { name: call.name, arguments: call.arguments });
        const text = textOf(result);
        const failed = result?.isError === true;
        console.log(
          `\n=== ${call.label} [${call.name}] ${failed ? 'ERROR' : 'ok'} ${Date.now() - started} ms`,
        );
        console.log(text.slice(0, 1200));
      } catch (error) {
        console.log(`\n=== ${call.label} [${call.name}] FAILED: ${error}`);
      }
    }
  } catch (error) {
    console.error(`handshake failed: ${error}`);
    if (stderr) console.error(stderr.slice(-800));
    process.exitCode = 1;
  } finally {
    clearTimeout(timer);
    child.kill();
  }
})();
