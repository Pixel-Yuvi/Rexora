#!/usr/bin/env node
// Local RAG and factory server for this repository over the Model Context Protocol.
// No network, no key. The index refreshes itself when a source file changes.
//
// Tools:
//   search_codebase(query, k)                 ranked path:line chunks
//   repo_overview()                           index size, terms and build time
//   rag_refresh()                             rebuild the index now
//   factory_submit(agent, task, files)        open a claim on changed files
//   factory_verify(id, by)                    re-run the checks as a second agent
//   factory_status(id?)                       claims and their verdicts

import { createInterface } from 'node:readline';
import { search, indexOverview, ensureFresh } from './rag-core.mjs';
import {
  submitClaim,
  verifyClaim,
  factoryStatus,
  formatClaim,
  loadClaim,
  listChecks,
} from './factory-core.mjs';

const TOOLS = [
  {
    name: 'search_codebase',
    description:
      'Search this repository by keyword and return the best matching code and document chunks with file paths and line ranges. Use it before you edit a file you have not read. The index rebuilds itself when a file changed.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'What to find, in plain words or symbols.' },
        k: { type: 'number', description: 'How many chunks to return. Default 8, max 25.' },
      },
      required: ['query'],
    },
  },
  {
    name: 'repo_overview',
    description: 'Report how many files and chunks the local index holds, and when it was built.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'rag_refresh',
    description: 'Rebuild the local index now and report its size. Use it after a large edit or a pull.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'factory_submit',
    description:
      'Open a claim after you change files. The claim holds the files you touched and their hashes. A different agent must verify it before the gate approves it. Pass the files yourself, or leave files out to take every changed path from git status.',
    inputSchema: {
      type: 'object',
      properties: {
        agent: { type: 'string', description: 'Your agent name, for example kilo, claude, codex.' },
        task: { type: 'string', description: 'The task in a few words.' },
        summary: { type: 'string', description: 'What you changed and what you did not check.' },
        files: {
          type: 'array',
          items: { type: 'string' },
          description: 'Repository relative paths you changed.',
        },
        checks: {
          type: 'array',
          items: { type: 'string' },
          description: `Checks the verifier must run. Default: typecheck, lint, tests. Available: ${listChecks().join(', ')}.`,
        },
      },
      required: ['agent', 'task'],
    },
  },
  {
    name: 'factory_verify',
    description:
      'Verify another agent claim: re-run the checks on the current tree, compare the file hashes, record a verdict, and let the gate approve or reject. You cannot verify your own claim.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Claim id from factory_submit or factory_status.' },
        by: { type: 'string', description: 'Your agent name. Must differ from the claim author.' },
        full: { type: 'boolean', description: 'Also run the production build. Slower.' },
        checks: {
          type: 'array',
          items: { type: 'string' },
          description: 'Replace the claim check list for this run.',
        },
        notes: { type: 'string', description: 'What you saw, including anything you could not check.' },
      },
      required: ['id', 'by'],
    },
  },
  {
    name: 'factory_status',
    description: 'List open claims with their verdicts, or show one claim in full.',
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'string', description: 'Optional claim id.' } },
    },
  },
];

function callTool(name, args) {
  if (name === 'repo_overview') {
    const info = indexOverview();
    return [
      `Index built ${info.builtAt}${info.refreshedNow ? ' (refreshed now)' : ''}`,
      `files: ${info.files}`,
      `chunks: ${info.chunks}`,
      `terms: ${info.terms}`,
      `root: ${info.root}`,
    ].join('\n');
  }
  if (name === 'rag_refresh') {
    const built = ensureFresh({ force: true });
    return `index: ${built.files} files, ${built.chunks} chunks, ${built.terms} terms in ${built.ms} ms`;
  }
  if (name === 'search_codebase') {
    const k = Math.min(Math.max(Number(args?.k) || 8, 1), 25);
    const rows = search(String(args?.query || ''), k);
    if (rows.length === 0) return 'No match. Try other words, or run: npm run rag:index';
    return rows
      .map((r) => `${r.path}:${r.lines}  score ${r.score}\n\`\`\`\n${r.text}\n\`\`\``)
      .join('\n\n');
  }
  if (name === 'factory_submit') {
    const claim = submitClaim({
      agent: args?.agent,
      task: args?.task,
      summary: args?.summary,
      files: args?.files,
      checks: args?.checks,
    });
    return `${formatClaim(claim)}\n\nnext: call factory_verify with id ${claim.id} and a different agent name.`;
  }
  if (name === 'factory_verify') {
    const result = verifyClaim({
      id: args?.id,
      by: args?.by,
      full: args?.full === true,
      checks: args?.checks,
      notes: args?.notes,
    });
    return `${formatClaim(result.claim)}\ngate: ${result.gate.reason}`;
  }
  if (name === 'factory_status') {
    return args?.id ? formatClaim(loadClaim(String(args.id))) : factoryStatus();
  }
  throw new Error(`Unknown tool: ${name}`);
}

function reply(id, result) {
  process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, result }) + '\n');
}
function fail(id, code, message) {
  process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, error: { code, message } }) + '\n');
}

const rl = createInterface({ input: process.stdin });
rl.on('line', (line) => {
  const text = line.trim();
  if (!text) return;
  let msg;
  try {
    msg = JSON.parse(text);
  } catch {
    return;
  }
  if (msg.id === undefined) return; // notification
  try {
    switch (msg.method) {
      case 'initialize':
        reply(msg.id, {
          protocolVersion: msg.params?.protocolVersion || '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: 'rexora-rag', version: '1.1.0' },
        });
        break;
      case 'tools/list':
        reply(msg.id, { tools: TOOLS });
        break;
      case 'tools/call': {
        const out = callTool(msg.params?.name, msg.params?.arguments || {});
        reply(msg.id, { content: [{ type: 'text', text: out }] });
        break;
      }
      default:
        fail(msg.id, -32601, `Method not found: ${msg.method}`);
    }
  } catch (error) {
    fail(msg.id, -32000, error.message);
  }
});
