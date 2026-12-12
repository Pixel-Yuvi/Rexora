#!/usr/bin/env node
// Builds a local search index of this repository for the RAG MCP server.
// No network, no model download, no API key. Writes .rag/index.json.

import { readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, relative, extname, sep } from 'node:path';

const ROOT = process.cwd();
const OUT_DIR = join(ROOT, '.rag');
const OUT_FILE = join(OUT_DIR, 'index.json');

const ROOTS = ['src', 'server/src', 'supabase', 'docs', 'planning', 'e2e', 'scripts', '.'];
const EXT = new Set(['.ts', '.tsx', '.js', '.mjs', '.json', '.md', '.sql', '.css', '.yml', '.yaml']);
const SKIP_DIRS = new Set([
  'node_modules', '.git', '.next', 'dist', 'build', 'coverage', '.rag', '.tmp', 'test-results',
  '.netlify', '.playwright', 'reference-downloads', 'Images se download kro', 'postiz-app', 'trypost',
  'mixpost', 'Socioboard-5.0', 'hyperframes', 'motion-canvas', 'Gravitas', 'evidence', '_api_trees',
  'research', 'assets', 'public', '.agents', '.planning', '.kilo', '.kiro', '.vscode',
]);
const MAX_FILE_BYTES = 400_000;
const CHUNK_LINES = 40;
const OVERLAP = 8;

function walk(dir, seen, out) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(full, seen, out);
    } else if (EXT.has(extname(entry.name))) {
      let size = 0;
      try {
        size = statSync(full).size;
      } catch {
        continue;
      }
      if (size === 0 || size > MAX_FILE_BYTES) continue;
      if (seen.has(full)) continue;
      seen.add(full);
      out.push(full);
    }
  }
  return out;
}

const files = [];
const seen = new Set();
for (const root of ROOTS) {
  const full = join(ROOT, root);
  if (root === '.') {
    for (const entry of readdirSync(full, { withFileTypes: true })) {
      if (entry.isFile() && EXT.has(extname(entry.name))) {
        const p = join(full, entry.name);
        if (!seen.has(p) && statSync(p).size <= MAX_FILE_BYTES) {
          seen.add(p);
          files.push(p);
        }
      }
    }
    continue;
  }
  try {
    if (!statSync(full).isDirectory()) continue;
  } catch {
    continue;
  }
  walk(full, seen, files);
}

function tokenize(text) {
  const out = [];
  for (const raw of text.toLowerCase().split(/[^a-z0-9_]+/)) {
    if (raw.length < 3) continue;
    out.push(raw);
    if (raw.includes('_')) out.push(...raw.split('_').filter((p) => p.length >= 3));
  }
  return out;
}

const chunks = [];
for (const file of files) {
  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    continue;
  }
  if (text.includes('\u0000')) continue;
  const lines = text.split(/\r?\n/);
  const rel = relative(ROOT, file).split(sep).join('/');
  for (let start = 0; start < lines.length; start += CHUNK_LINES - OVERLAP) {
    const end = Math.min(start + CHUNK_LINES, lines.length);
    const body = lines.slice(start, end).join('\n');
    if (body.trim().length === 0) continue;
    chunks.push({ id: chunks.length, path: rel, start: start + 1, end, text: body });
    if (end === lines.length) break;
  }
}

const postings = new Map();
const lengths = new Array(chunks.length);
for (const chunk of chunks) {
  const tokens = tokenize(chunk.path + '\n' + chunk.text);
  lengths[chunk.id] = tokens.length;
  const tf = new Map();
  for (const token of tokens) tf.set(token, (tf.get(token) || 0) + 1);
  for (const [token, count] of tf) {
    let list = postings.get(token);
    if (!list) {
      list = [];
      postings.set(token, list);
    }
    list.push(chunk.id, count);
  }
}

const avgLength = lengths.reduce((a, b) => a + b, 0) / Math.max(lengths.length, 1);
mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(
  OUT_FILE,
  JSON.stringify({
    builtAt: new Date().toISOString(),
    root: ROOT,
    files: files.length,
    chunks: chunks.length,
    avgLength,
    chunksMeta: chunks.map((c) => ({ path: c.path, start: c.start, end: c.end, text: c.text })),
    lengths,
    postings: Object.fromEntries(postings),
  }),
);

console.log(`index: ${files.length} files, ${chunks.length} chunks, ${postings.size} terms`);
console.log(`written: ${relative(ROOT, OUT_FILE)}`);
