#!/usr/bin/env node
// Local RAG server for this repository over the Model Context Protocol.
// Reads .rag/index.json, built by scripts/rag-index.mjs. No network, no key.
//
// Tools:
//   search_codebase(query, k)  ranked path:line chunks
//   repo_overview()            index size and build time

import { createInterface } from 'node:readline';
import { loadIndex, search } from './rag-core.mjs';

const TOOLS = [
  {
    name: 'search_codebase',
    description:
      'Search this repository by keyword and return the best matching code and document chunks with file paths and line ranges. Use it before you edit a file you have not read.',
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
];

function callTool(name, args) {
  if (name === 'repo_overview') {
    const idx = loadIndex();
    return `Index built ${idx.builtAt}\nfiles: ${idx.files}\nchunks: ${idx.chunks}\nroot: ${idx.root}`;
  }
  if (name === 'search_codebase') {
    const k = Math.min(Math.max(Number(args?.k) || 8, 1), 25);
    const rows = search(String(args?.query || ''), k);
    if (rows.length === 0) return 'No match. Try other words, or run: npm run rag:index';
    return rows
      .map((r) => `${r.path}:${r.lines}  score ${r.score}\n\`\`\`\n${r.text}\n\`\`\``)
      .join('\n\n');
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
          serverInfo: { name: 'rexora-rag', version: '1.0.0' },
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
