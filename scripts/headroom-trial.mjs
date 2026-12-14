#!/usr/bin/env node
/**
 * Measure what the headroom MCP tools do to a large output.
 *
 * Usage:
 *   node scripts/headroom-trial.mjs                          # standard input set
 *   node scripts/headroom-trial.mjs path/to/large.txt        # one file
 *   node scripts/headroom-trial.mjs --json                   # machine-readable report
 *
 * Each run starts one `headroom mcp serve` session, then for every input:
 * compress, retrieve by hash, compare the retrieved text with the original,
 * and read the session stats. It also records the size of the tools/list reply,
 * which is the schema cost an agent pays for the three tools.
 *
 * Token counts come from Headroom. If its tokenizer did not load, Headroom
 * reports estimated counts, and this script says so instead of calling them exact.
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exe = path.join(process.env.USERPROFILE || '', '.local', 'bin', 'headroom.exe');
const machineCache = 'C:/Users/Yuvraj/AppData/Local/Temp';

function standardInputs() {
  const out = [];
  const lock = path.join(projectRoot, 'package-lock.json');
  if (fs.existsSync(lock)) out.push({ label: 'package manifest (JSON)', file: lock });
  const pkg = path.join(projectRoot, 'package.json');
  if (fs.existsSync(pkg)) out.push({ label: 'package.json (small)', file: pkg });
  return out;
}

const args = process.argv.slice(2);
const machine = args.includes('--json');
const explicit = args.filter((a) => !a.startsWith('--'));

const inputs = explicit.length
  ? explicit.map((file) => ({ label: path.basename(file), file: path.resolve(file) }))
  : standardInputs();

const child = spawn(exe, ['mcp', 'serve'], {
  stdio: ['pipe', 'pipe', 'pipe'],
  shell: process.platform === 'win32',
  env: {
    ...process.env,
    // Give the tokenizer time to load, so counts are exact when the cache allows it.
    HEADROOM_TIKTOKEN_LOAD_TIMEOUT_SECONDS: process.env.HEADROOM_TIKTOKEN_LOAD_TIMEOUT_SECONDS || '30',
    TIKTOKEN_CACHE_DIR: process.env.TIKTOKEN_CACHE_DIR || path.join(machineCache, 'tiktoken-cache'),
  },
});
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

  const toolsStart = Date.now();
  const tools = await send('tools/list', {});
  const toolsBytes = JSON.stringify(tools).length;
  const toolsMs = Date.now() - toolsStart;

  const report = {
    server: `${init.serverInfo?.name || 'headroom'} ${init.serverInfo?.version || '?'}`,
    toolNames: (tools.tools || []).map((tool) => tool.name),
    toolsListBytes: toolsBytes,
    toolsListMs: toolsMs,
    tokenizerExact: null,
    rows: [],
  };

  for (const input of inputs) {
    const content = fs.readFileSync(input.file, 'utf8');
    const started = Date.now();
    const compressed = jsonOf(await send('tools/call', { name: 'headroom_compress', arguments: { content } }));
    const compressMs = Date.now() - started;
    const hash = compressed.hash || '(none)';
    const compressedText = String(compressed.compressed ?? '');

    const retrieveStart = Date.now();
    const retrievedRaw = textOf(await send('tools/call', { name: 'headroom_retrieve', arguments: { hash } }));
    const retrieveMs = Date.now() - retrieveStart;
    let restored = retrievedRaw;
    let source = 'unknown';
    try {
      const envelope = JSON.parse(retrievedRaw);
      if (typeof envelope.original_content === 'string') restored = envelope.original_content;
      if (envelope.source) source = envelope.source;
    } catch {
      /* plain text reply */
    }

    const tokensIn = compressed.original_tokens ?? null;
    const tokensOut = compressed.compressed_tokens ?? null;
    const netChars = compressedText.length - content.length;

    report.rows.push({
      label: input.label,
      charsIn: content.length,
      charsOut: compressedText.length,
      bytesIn: Buffer.byteLength(content),
      tokensIn,
      tokensOut,
      savingsPercent: compressed.savings_percent ?? null,
      transform: (compressed.transforms || []).join(', '),
      compressMs,
      retrieveMs,
      retrieveChars: retrievedRaw.length,
      retrievedFrom: source,
      lossless: restored === content,
      hash,
      netChars,
    });
  }

  const stats = jsonOf(await send('tools/call', { name: 'headroom_stats', arguments: {} }));
  report.stats = {
    compressions: stats.compressions,
    retrievals: stats.retrievals,
    totalTokensSaved: stats.total_tokens_saved,
    savingsPercent: stats.savings_percent,
    estimatedCostSavedUsd: stats.estimated_cost_saved_usd,
    proxy: stats.proxy?.status,
    storeEntries: stats.store?.entries,
  };
  report.stderrTail = stderr.trim().split('\n').slice(-4).join(' | ');
  report.tokenizerExact = !/did not load|falling back to token estimation/i.test(stderr);

  if (machine) {
    console.log(JSON.stringify(report, null, 2));
    done(0);
    return;
  }

  console.log(`server: ${report.server}, tools: ${report.toolNames.join(', ')}`);
  console.log(
    `tools/list schema: ${report.toolsListBytes} bytes (${report.toolsListMs} ms) — the cost an agent pays to expose these tools`,
  );
  console.log(
    `token counts: ${report.tokenizerExact ? 'from the tokenizer' : 'ESTIMATED (tokenizer did not load; treat percentages as size ratios)'}`,
  );
  console.log('');
  for (const row of report.rows) {
    console.log(`--- ${row.label} ---`);
    console.log(
      `  size     : ${row.charsIn} -> ${row.charsOut} chars (${row.netChars > 0 ? '+' : ''}${row.netChars} vs original)`,
    );
    console.log(`  tokens   : ${row.tokensIn} -> ${row.tokensOut} (${row.savingsPercent}% claimed)`);
    console.log(`  transform: ${row.transform || '(none)'}`);
    console.log(`  latency  : compress ${row.compressMs} ms, retrieve ${row.retrieveMs} ms`);
    console.log(
      `  retrieve : ${row.retrieveChars} chars from ${row.retrievedFrom}, lossless: ${row.lossless}`,
    );
  }
  console.log('');
  console.log(`stats: ${JSON.stringify(report.stats)}`);
  console.log(`stderr: ${report.stderrTail}`);
  done(0);
})().catch((error) => {
  console.error(`FAILED: ${error}`);
  if (stderr.trim()) console.error(`stderr: ${stderr.trim().split('\n').slice(-5).join(' | ')}`);
  done(1);
});
