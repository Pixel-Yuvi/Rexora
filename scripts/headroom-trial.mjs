#!/usr/bin/env node
/**
 * Drive the headroom MCP server end to end and measure what the tools do.
 *
 * Usage:
 *   node scripts/headroom-trial.mjs                     # package-lock.json
 *   node scripts/headroom-trial.mjs path/to/large.txt
 *
 * Steps: spawn `headroom mcp serve`, compress the file, retrieve it by hash,
 * compare the retrieved text with the original, then read session stats.
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = process.argv[2] || path.join(projectRoot, 'package-lock.json');
const content = fs.readFileSync(target, 'utf8');
const exe = path.join(process.env.USERPROFILE || '', '.local', 'bin', 'headroom.exe');

const child = spawn(exe, ['mcp', 'serve'], { stdio: ['pipe', 'pipe', 'pipe'], shell: true });
let buffer = '';
let stderr = '';
let nextId = 1;
const pending = new Map();

const send = (method, params) =>
  new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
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
child.stderr.on('data', (chunk) => {
  stderr += chunk.toString();
});

const textOf = (result) => (result.content || []).map((part) => part.text || '').join('\n');
const jsonOf = (result) => {
  const text = textOf(result);
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return { raw: text };
    try {
      return JSON.parse(match[0]);
    } catch {
      return { raw: text };
    }
  }
};

const done = (code) => {
  try {
    child.kill();
  } catch {
    /* ignore */
  }
  process.exitCode = code;
};

(async () => {
  const init = await send('initialize', {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'rexora-headroom-trial', version: '1.0.0' },
  });
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
  console.log(`server: ${init.serverInfo?.name} ${init.serverInfo?.version || '?'}`);
  console.log(`input: ${path.basename(target)}, ${content.length} chars, ${(Buffer.byteLength(content) / 1024).toFixed(0)} KiB`);

  const started = Date.now();
  const compressed = jsonOf(await send('tools/call', { name: 'headroom_compress', arguments: { content } }));
  const compressMs = Date.now() - started;
  const hash = compressed.hash || compressed.id || '(none)';
  console.log('\ncompress:');
  console.log(
    `  tokens ${compressed.original_tokens} -> ${compressed.compressed_tokens}` +
      ` (savings ${compressed.savings_percent}%), ${compressMs} ms`,
  );
  console.log(`  hash: ${hash}`);
  console.log(`  transforms: ${JSON.stringify(compressed.transforms)}`);
  const sample = String(compressed.compressed ?? '');
  console.log(`  compressed chars: ${sample.length}`);
  console.log(`  first 300 chars:\n${sample.slice(0, 300)}`);

  const retrieveStart = Date.now();
  const retrievedRaw = textOf(await send('tools/call', { name: 'headroom_retrieve', arguments: { hash } }));
  let restored = retrievedRaw;
  try {
    const envelope = JSON.parse(retrievedRaw);
    if (typeof envelope.original_content === 'string') restored = envelope.original_content;
  } catch {
    /* plain text response */
  }
  console.log('\nretrieve:');
  console.log(`  ${retrievedRaw.length} chars in ${Date.now() - retrieveStart} ms`);
  const roundTrip = restored === content;
  const containsOriginal = restored.includes(content.slice(0, 500));
  console.log(`  exact match with original: ${roundTrip}`);
  console.log(`  contains original head: ${containsOriginal}`);
  if (!roundTrip && !containsOriginal) {
    console.log(`  retrieved head: ${restored.slice(0, 300)}`);
  }

  const stats = jsonOf(await send('tools/call', { name: 'headroom_stats', arguments: {} }));
  console.log('\nstats:');
  console.log(JSON.stringify(stats, null, 2).slice(0, 1500));

  if (stderr.trim()) console.log(`\nserver stderr tail: ${stderr.trim().split('\n').slice(-3).join(' | ')}`);
  done(0);
})().catch((error) => {
  console.error(`FAILED: ${error}`);
  if (stderr.trim()) console.error(`stderr: ${stderr.trim().split('\n').slice(-5).join(' | ')}`);
  done(1);
});
