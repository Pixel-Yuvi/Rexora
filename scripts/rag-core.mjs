// Shared search code for the RAG index. Used by rag-mcp.mjs and rag-search.mjs.

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const INDEX_FILE = join(ROOT, '.rag', 'index.json');

let cache = null;

export function loadIndex() {
  if (cache) return cache;
  if (!existsSync(INDEX_FILE)) {
    throw new Error('No index yet. Run: npm run rag:index');
  }
  const raw = JSON.parse(readFileSync(INDEX_FILE, 'utf8'));
  raw.postingMap = new Map(Object.entries(raw.postings));
  cache = raw;
  return cache;
}

export function tokenize(text) {
  const out = [];
  for (const raw of text.toLowerCase().split(/[^a-z0-9_]+/)) {
    if (raw.length < 3) continue;
    out.push(raw);
    if (raw.includes('_')) out.push(...raw.split('_').filter((p) => p.length >= 3));
  }
  return out;
}

export function search(query, k = 8) {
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
