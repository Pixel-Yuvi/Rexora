#!/usr/bin/env node
// Shared index and search code for the local RAG. No network, no key, no download.
// Used by rag-index.mjs (build), rag-search.mjs (CLI) and rag-mcp.mjs (MCP).
//
// search() keeps the index fresh on its own. If a file changed, it rebuilds
// before it answers, so every agent reads current text without extra steps.

import {
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
  mkdirSync,
  existsSync,
} from 'node:fs';
import { join, dirname, relative, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
export const RAG_DIR = join(ROOT, '.rag');
const INDEX_FILE = join(RAG_DIR, 'index.json');
const STATE_FILE = join(RAG_DIR, 'state.json');

const ROOTS = ['src', 'server/src', 'supabase', 'docs', 'planning', 'e2e', 'scripts', '.'];
const EXT = new Set(['.ts', '.tsx', '.js', '.mjs', '.json', '.md', '.sql', '.css', '.yml', '.yaml']);
const SKIP_DIRS = new Set([
  'node_modules', '.git', '.next', 'dist', 'build', 'coverage', '.rag', '.tmp', 'test-results',
  '.netlify', '.playwright', 'reference-downloads', 'Images se download kro', 'postiz-app', 'trypost',
  'mixpost', 'Socioboard-5.0', 'hyperframes', 'motion-canvas', 'Gravitas', 'evidence', '_api_trees',
  'research', 'assets', 'public', '.agents', '.planning', '.kilo', '.kiro', '.vscode', '.factory',
]);
const MAX_FILE_BYTES = 400_000;
const CHUNK_LINES = 40;
const OVERLAP = 8;
const CHECK_TTL_MS = 4000;

let cache = null;
let lastCheck = 0;
let lastBuild = null;

export function tokenize(text) {
  const out = [];
  for (const raw of text.toLowerCase().split(/[^a-z0-9_]+/)) {
    if (raw.length < 3) continue;
    out.push(raw);
    if (raw.includes('_')) out.push(...raw.split('_').filter((p) => p.length >= 3));
  }
  return out;
}

function collectFrom(dir, seen, out) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      collectFrom(full, seen, out);
      continue;
    }
    if (!EXT.has(extname(entry.name))) continue;
    let stat;
    try {
      stat = statSync(full);
    } catch {
      continue;
    }
    if (stat.size === 0 || stat.size > MAX_FILE_BYTES) continue;
    if (seen.has(full)) continue;
    seen.add(full);
    out.push({ path: full, size: stat.size, mtimeMs: stat.mtimeMs });
  }
}

export function collectSources(root = ROOT) {
  const seen = new Set();
  const out = [];
  for (const rel of ROOTS) {
    const full = join(root, rel);
    if (rel === '.') {
      let entries;
      try {
        entries = readdirSync(full, { withFileTypes: true });
      } catch {
        continue;
      }
      for (const entry of entries) {
        if (!entry.isFile() || !EXT.has(extname(entry.name))) continue;
        const path = join(full, entry.name);
        let stat;
        try {
          stat = statSync(path);
        } catch {
          continue;
        }
        if (stat.size === 0 || stat.size > MAX_FILE_BYTES || seen.has(path)) continue;
        seen.add(path);
        out.push({ path, size: stat.size, mtimeMs: stat.mtimeMs });
      }
      continue;
    }
    let stat;
    try {
      stat = statSync(full);
    } catch {
      continue;
    }
    if (!stat.isDirectory()) continue;
    collectFrom(full, seen, out);
  }
  return out;
}

function fingerprint(sources) {
  let newestMtime = 0;
  let totalSize = 0;
  for (const source of sources) {
    if (source.mtimeMs > newestMtime) newestMtime = source.mtimeMs;
    totalSize += source.size;
  }
  return { files: sources.length, newestMtime, totalSize };
}

export function buildIndex({ root = ROOT, quiet = false } = {}) {
  const started = Date.now();
  const sources = collectSources(root);
  const chunks = [];

  for (const source of sources) {
    let text;
    try {
      text = readFileSync(source.path, 'utf8');
    } catch {
      continue;
    }
    if (text.includes('\u0000')) continue;
    const lines = text.split(/\r?\n/);
    const rel = relative(root, source.path).split(sep).join('/');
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
  const builtAt = new Date().toISOString();
  mkdirSync(RAG_DIR, { recursive: true });
  writeFileSync(
    INDEX_FILE,
    JSON.stringify({
      builtAt,
      root,
      files: sources.length,
      chunks: chunks.length,
      avgLength,
      chunksMeta: chunks.map((c) => ({ path: c.path, start: c.start, end: c.end, text: c.text })),
      lengths,
      postings: Object.fromEntries(postings),
    }),
  );
  writeFileSync(
    STATE_FILE,
    JSON.stringify({ ...fingerprint(sources), builtAt, ms: Date.now() - started }),
  );

  cache = null;
  lastCheck = Date.now();
  lastBuild = {
    rebuilt: true,
    files: sources.length,
    chunks: chunks.length,
    terms: postings.size,
    ms: Date.now() - started,
    builtAt,
  };
  if (!quiet) {
    console.log(`index: ${lastBuild.files} files, ${lastBuild.chunks} chunks, ${lastBuild.terms} terms`);
    console.log(`written: ${relative(root, INDEX_FILE)}`);
  }
  return lastBuild;
}

export function ensureFresh({ force = false, maxAgeMs = CHECK_TTL_MS } = {}) {
  const now = Date.now();
  if (!force && cache && now - lastCheck < maxAgeMs) return { rebuilt: false, ...lastBuild };
  lastCheck = now;

  let state = null;
  try {
    state = JSON.parse(readFileSync(STATE_FILE, 'utf8'));
  } catch {
    state = null;
  }
  const current = fingerprint(collectSources());
  const stale =
    force ||
    !state ||
    !existsSync(INDEX_FILE) ||
    state.files !== current.files ||
    state.newestMtime !== current.newestMtime ||
    state.totalSize !== current.totalSize;

  if (!stale) return { rebuilt: false, ...(lastBuild || current) };
  return { ...buildIndex({ quiet: true }) };
}

function readIndex() {
  const raw = JSON.parse(readFileSync(INDEX_FILE, 'utf8'));
  raw.postingMap = new Map(Object.entries(raw.postings));
  return raw;
}

export function loadIndex() {
  if (cache) return cache;
  if (!existsSync(INDEX_FILE)) {
    buildIndex({ quiet: true });
  }
  try {
    cache = readIndex();
  } catch {
    buildIndex({ quiet: true });
    cache = readIndex();
  }
  return cache;
}

export function indexOverview() {
  const fresh = ensureFresh();
  const idx = loadIndex();
  return {
    builtAt: idx.builtAt,
    files: idx.files,
    chunks: idx.chunks,
    terms: Object.keys(idx.postings).length,
    root: idx.root,
    refreshedNow: fresh.rebuilt === true,
  };
}

export function search(query, k = 8) {
  ensureFresh();
  const idx = loadIndex();
  const terms = [...new Set(tokenize(query))];
  if (terms.length === 0) return [];
  const scores = new Map();
  const total = idx.chunksMeta.length;
  const k1 = 1.5;
  const b = 0.75;
  for (const term of terms) {
    const list = idx.postingMap.get(term);
    if (!list) continue;
    const df = list.length / 2;
    const idf = Math.log(1 + (total - df + 0.5) / (df + 0.5));
    for (let i = 0; i < list.length; i += 2) {
      const id = list[i];
      const tf = list[i + 1];
      const norm = (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (idx.lengths[id] / idx.avgLength)));
      scores.set(id, (scores.get(id) || 0) + idf * norm);
    }
  }
  return [...scores.entries()]
    .sort((a, b2) => b2[1] - a[1])
    .slice(0, k)
    .map(([id, score]) => {
      const meta = idx.chunksMeta[id];
      return {
        path: meta.path,
        lines: `${meta.start}-${meta.end}`,
        score: Number(score.toFixed(3)),
        text: meta.text.length > 1200 ? meta.text.slice(0, 1200) + '\n…' : meta.text,
      };
    });
}
