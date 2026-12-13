#!/usr/bin/env node
// Shared index and search code for the local RAG. No network, no key, no download.
// Used by rag-index.mjs (build), rag-search.mjs (CLI), rag-mcp.mjs (MCP) and
// factory-core.mjs (verify gate).
//
// Design rules:
//   1. Local only. Nothing leaves the machine, so no embedding provider sees project text.
//   2. Secret safe. A denylist of names, paths and content patterns keeps keys out of the index.
//   3. Incremental. A changed file is re-read; every other file keeps its chunks and hashes.
//   4. Source aware. Each chunk carries repo, commit, file hash, content hash, category and index date.
//
// search() keeps the index fresh on its own. If a file changed, it rebuilds
// before it answers, so every agent reads current text without extra steps.

import {
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
  renameSync,
  mkdirSync,
  existsSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join, dirname, relative, resolve, extname, sep, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
export const RAG_DIR = join(ROOT, '.rag');
const INDEX_FILE = join(RAG_DIR, 'index.json');
const STATE_FILE = join(RAG_DIR, 'state.json');

// `only` narrows a root to one file name, so 500+ skills cost one file each.
const ROOTS = [
  { dir: 'src' },
  { dir: 'server/src' },
  { dir: 'supabase' },
  { dir: 'docs' },
  { dir: 'planning' },
  { dir: 'e2e' },
  { dir: 'scripts' },
  { dir: '.agents/skills', only: /^skill\.md$/i },
  { dir: '.' },
];

const EXT = new Set(['.ts', '.tsx', '.js', '.mjs', '.json', '.md', '.sql', '.css', '.yml', '.yaml']);
const SKIP_DIRS = new Set([
  'node_modules', '.git', '.next', 'dist', 'build', 'coverage', '.rag', '.tmp', 'test-results',
  '.netlify', '.playwright', 'reference-downloads', 'Images se download kro', 'postiz-app', 'trypost',
  'mixpost', 'Socioboard-5.0', 'hyperframes', 'motion-canvas', 'Gravitas', 'evidence', '_api_trees',
  'research', 'assets', 'public', '.planning', '.kilo', '.kiro', '.vscode', '.factory', '.org',
  '.gsd', 'gsd-core', '.gsd-staging', 'plugins', 'hooks', 'agents',
]);
const MAX_FILE_BYTES = 400_000;
const CHUNK_LINES = 40;
const OVERLAP = 8;
const CHECK_TTL_MS = 4000;

// --- secret denylist -------------------------------------------------------
// A file is skipped when its name or path looks like a credential store.
const ALLOWED_TEMPLATES = /\.(example|sample|template|md)$/i;
const DENY_NAME =
  /^(\.env(\.[^.]+)*|\.npmrc|\.netrc|\.pgpass|credentials(\.json)?|secrets?(\.json|\.ya?ml)?|.*\.(pem|key|p12|pfx|jks|keystore)|id_(rsa|dsa|ecdsa|ed25519))$/i;
const DENY_CONTENT = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bgh[pousr]_[A-Za-z0-9]{20,}\b/,
  /\bsk-[A-Za-z0-9]{20,}\b/,
  /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/,
  /\beyJ[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{8,}\b/,
  /\bservice_role\b\s*[:=]\s*["'][A-Za-z0-9._-]{20,}["']/i,
];

export function isDeniedName(name, rel = '') {
  if (ALLOWED_TEMPLATES.test(name)) return false;
  if (!DENY_NAME.test(name)) return false;
  // `.env.example` is a template and stays readable; `.env` and `.env.local` do not.
  return !/\.(example|sample|template)$/i.test(rel || name);
}

export function hasSecretContent(text) {
  return DENY_CONTENT.some((pattern) => pattern.test(text));
}

// --- source categories -----------------------------------------------------
export function categoryOf(rel) {
  const path = rel.split(sep).join('/');
  if (path.startsWith('.agents/skills/')) return 'skill';
  if (path.startsWith('server/src/')) return 'source-server';
  if (path.startsWith('src/')) return 'source-frontend';
  if (path.startsWith('supabase/')) return 'database';
  if (path.startsWith('e2e/') || /\.test\.tsx?$/.test(path)) return 'test';
  if (path.startsWith('scripts/')) return 'tooling';
  if (path.startsWith('planning/')) return 'planning';
  if (path.startsWith('docs/')) return 'documentation';
  return 'root';
}

export const CATEGORIES = [
  'source-frontend',
  'source-server',
  'database',
  'test',
  'tooling',
  'planning',
  'documentation',
  'skill',
  'root',
];

// --- git commit ------------------------------------------------------------
export function headCommit() {
  const result = spawnSync('git', ['rev-parse', '--short', 'HEAD'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  return result.status === 0 ? String(result.stdout).trim() : 'unknown';
}

let commitCache = null;
function currentCommit() {
  if (commitCache === null) commitCache = headCommit();
  return commitCache;
}

export function tokenize(text) {
  const out = [];
  for (const raw of text.toLowerCase().split(/[^a-z0-9_]+/)) {
    if (raw.length < 3) continue;
    out.push(raw);
    if (raw.includes('_')) out.push(...raw.split('_').filter((part) => part.length >= 3));
  }
  return out;
}

function sha(text) {
  return createHash('sha256').update(text).digest('hex').slice(0, 16);
}

function collectFrom(dir, seen, out, only) {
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
      collectFrom(full, seen, out, only);
      continue;
    }
    if (only && !only.test(entry.name)) continue;
    if (!EXT.has(extname(entry.name))) continue;
    if (isDeniedName(entry.name, full)) continue;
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
  for (const entry of ROOTS) {
    const full = join(root, entry.dir);
    if (entry.dir === '.') {
      let entries;
      try {
        entries = readdirSync(full, { withFileTypes: true });
      } catch {
        continue;
      }
      for (const dirent of entries) {
        if (!dirent.isFile() || !EXT.has(extname(dirent.name))) continue;
        if (isDeniedName(dirent.name, dirent.name)) continue;
        const path = join(full, dirent.name);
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
    collectFrom(full, seen, out, entry.only);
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

function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

function writeJson(file, data) {
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(data));
  renameSync(tmp, file);
}

let cache = null;
let lastCheck = 0;
let lastBuild = null;

export function buildIndex({ root = ROOT, quiet = false } = {}) {
  const started = Date.now();
  const sources = collectSources(root);
  const commit = currentCommit();
  const now = new Date().toISOString();
  const prev = readJson(INDEX_FILE);
  const prevFileMap = prev?.fileMap && typeof prev.fileMap === 'object' ? prev.fileMap : {};
  const prevChunks = new Map();
  if (Array.isArray(prev?.chunksMeta)) {
    for (const chunk of prev.chunksMeta) {
      if (!chunk?.path || typeof chunk.text !== 'string') continue;
      let list = prevChunks.get(chunk.path);
      if (!list) {
        list = [];
        prevChunks.set(chunk.path, list);
      }
      list.push(chunk);
    }
  }

  const fileMap = {};
  const chunks = [];
  const reread = [];
  let reusedFiles = 0;
  let newFiles = 0;
  let skippedSecretFiles = 0;

  for (const source of sources) {
    const rel = relative(root, source.path).split(sep).join('/');
    const before = prevFileMap[rel];
    const cachedChunks = prevChunks.get(rel);
    const unchanged =
      before && before.size === source.size && before.mtimeMs === source.mtimeMs && cachedChunks?.length > 0;

    if (unchanged) {
      reusedFiles += 1;
      fileMap[rel] = { ...before, indexedAt: before.indexedAt || now };
      for (const chunk of cachedChunks) {
        chunks.push({
          path: rel,
          start: chunk.start,
          end: chunk.end,
          text: chunk.text,
          sha: chunk.sha || sha(chunk.text),
          fileHash: before.sha,
          category: chunk.category || categoryOf(rel),
          indexedAt: chunk.indexedAt || now,
        });
      }
      continue;
    }

    let text;
    try {
      text = readFileSync(source.path, 'utf8');
    } catch {
      continue;
    }
    if (text.includes('\u0000')) continue;
    if (hasSecretContent(text)) {
      skippedSecretFiles += 1;
      continue;
    }
    newFiles += 1;
    reread.push(rel);
    const fileSha = sha(text);
    fileMap[rel] = { size: source.size, mtimeMs: source.mtimeMs, sha: fileSha, indexedAt: now };
    const lines = text.split(/\r?\n/);
    for (let start = 0; start < lines.length; start += CHUNK_LINES - OVERLAP) {
      const end = Math.min(start + CHUNK_LINES, lines.length);
      const body = lines.slice(start, end).join('\n');
      if (body.trim().length === 0) continue;
      chunks.push({
        path: rel,
        start: start + 1,
        end,
        text: body,
        sha: sha(body),
        fileHash: fileSha,
        category: categoryOf(rel),
        indexedAt: now,
      });
      if (end === lines.length) break;
    }
  }

  const removedFiles = Object.keys(prevFileMap).filter((rel) => !fileMap[rel]).length;

  const postings = new Map();
  const lengths = new Array(chunks.length);
  chunks.forEach((chunk, id) => {
    chunk.id = id;
    const tokens = tokenize(`${chunk.path}\n${chunk.text}`);
    lengths[id] = tokens.length;
    const tf = new Map();
    for (const token of tokens) tf.set(token, (tf.get(token) || 0) + 1);
    for (const [token, count] of tf) {
      let list = postings.get(token);
      if (!list) {
        list = [];
        postings.set(token, list);
      }
      list.push(id, count);
    }
  });

  const avgLength = lengths.reduce((a, b) => a + b, 0) / Math.max(lengths.length, 1);
  const builtAt = now;
  writeJson(INDEX_FILE, {
    builtAt,
    commit,
    repo: 'Rexora',
    root,
    files: sources.length,
    chunks: chunks.length,
    avgLength,
    chunksMeta: chunks.map((chunk) => ({
      path: chunk.path,
      start: chunk.start,
      end: chunk.end,
      text: chunk.text,
      sha: chunk.sha,
      fileHash: chunk.fileHash,
      category: chunk.category,
      indexedAt: chunk.indexedAt,
    })),
    fileMap,
    lengths,
    postings: Object.fromEntries(postings),
  });
  writeJson(STATE_FILE, {
    ...fingerprint(sources),
    builtAt,
    commit,
    ms: Date.now() - started,
    reusedFiles,
    newFiles,
    removedFiles,
    skippedSecretFiles,
    reread,
  });

  cache = null;
  lastCheck = Date.now();
  lastBuild = {
    rebuilt: true,
    files: sources.length,
    chunks: chunks.length,
    terms: postings.size,
    ms: Date.now() - started,
    builtAt,
    commit,
    reusedFiles,
    newFiles,
    removedFiles,
    skippedSecretFiles,
    reread,
  };
  if (!quiet) {
    console.log(`index: ${lastBuild.files} files, ${lastBuild.chunks} chunks, ${lastBuild.terms} terms`);
    console.log(
      `commit ${commit} | reused ${reusedFiles} files, read ${newFiles}, removed ${removedFiles}, skipped ${skippedSecretFiles} secret-like`,
    );
    console.log(`written: ${relative(root, INDEX_FILE)}`);
  }
  return lastBuild;
}

export function ensureFresh({ force = false, maxAgeMs = CHECK_TTL_MS } = {}) {
  const now = Date.now();
  if (!force && cache && now - lastCheck < maxAgeMs) return { rebuilt: false, ...lastBuild };
  lastCheck = now;

  const state = readJson(STATE_FILE);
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

export function loadIndex() {
  if (cache) return cache;
  if (!existsSync(INDEX_FILE)) buildIndex({ quiet: true });
  let raw = readJson(INDEX_FILE);
  if (!raw) {
    buildIndex({ quiet: true });
    raw = readJson(INDEX_FILE);
  }
  raw.postingMap = new Map(Object.entries(raw.postings));
  cache = raw;
  return raw;
}

export function indexOverview() {
  const fresh = ensureFresh();
  const idx = loadIndex();
  return {
    builtAt: idx.builtAt,
    commit: idx.commit,
    files: idx.files,
    chunks: idx.chunks,
    terms: Object.keys(idx.postings).length,
    categories: indexStats().categories,
    root: idx.root,
    refreshedNow: fresh.rebuilt === true,
  };
}

export function indexStats() {
  const idx = loadIndex();
  const categories = {};
  const files = {};
  const seen = new Set();
  for (const chunk of idx.chunksMeta) {
    categories[chunk.category] = (categories[chunk.category] || 0) + 1;
    if (!seen.has(chunk.path)) {
      seen.add(chunk.path);
      files[chunk.category] = (files[chunk.category] || 0) + 1;
    }
  }
  return { categories, files, commit: idx.commit, builtAt: idx.builtAt };
}

const DEFAULT_EXCLUDE = [];

// Rank chunks by BM25, then keep only the requested category or path prefix.
export function searchFiltered(query, k = 8, options = {}) {
  ensureFresh();
  const idx = loadIndex();
  const category = options.category || null;
  const prefixes = [].concat(options.prefix || []).filter(Boolean);
  const exclude = [].concat(options.excludePrefix || DEFAULT_EXCLUDE).filter(Boolean);
  const terms = [...new Set(tokenize(query))];
  if (terms.length === 0) return [];

  const scores = new Map();
  const total = idx.chunksMeta.length;
  const k1 = 1.5;
  const b = 0.75;
  // A skill file describes how to work, not what this product does. Without a
  // penalty the 500+ short skill files outrank source for an ordinary question;
  // the evaluation set showed that on 2026-12-13. A skill query still ranks
  // skills first because the caller then sets category=skill.
  const skillPenalty = options.category === 'skill' ? 1 : 0.45;

  const matches = (chunk) => {
    if (category && chunk.category !== category) return false;
    if (prefixes.length > 0 && !prefixes.some((prefix) => chunk.path.startsWith(prefix))) return false;
    if (exclude.some((prefix) => chunk.path.startsWith(prefix))) return false;
    return true;
  };

  for (const term of terms) {
    const list = idx.postingMap.get(term);
    if (!list) continue;
    const df = list.length / 2;
    const idf = Math.log(1 + (total - df + 0.5) / (df + 0.5));
    for (let i = 0; i < list.length; i += 2) {
      const id = list[i];
      const tf = list[i + 1];
      const norm = (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (idx.lengths[id] / idx.avgLength)));
      const meta = idx.chunksMeta[id];
      const weight = meta.category === 'skill' ? skillPenalty : 1;
      const pathHit = terms.some((term) => meta.path.toLowerCase().includes(term)) ? 1.3 : 1;
      scores.set(id, (scores.get(id) || 0) + idf * norm * weight * pathHit);
    }
  }

  const retrievedAt = new Date().toISOString();
  return [...scores.entries()]
    .sort((a, b2) => b2[1] - a[1])
    .map(([id, score]) => ({ id, score, meta: idx.chunksMeta[id] }))
    .filter((row) => matches(row.meta))
    .slice(0, Math.max(1, k))
    .map(({ meta, score }) => ({
      path: meta.path,
      lines: `${meta.start}-${meta.end}`,
      start: meta.start,
      end: meta.end,
      score: Number(score.toFixed(3)),
      category: meta.category,
      commit: idx.commit,
      sha: meta.sha,
      fileHash: meta.fileHash,
      indexedAt: meta.indexedAt,
      retrievedAt,
      text: meta.text.length > 1200 ? `${meta.text.slice(0, 1200)}\n…` : meta.text,
    }));
}

export function search(query, k = 8) {
  return searchFiltered(query, k);
}

// --- retrieval quality signals ---------------------------------------------
// These are plain counts, not a model judgement. Each one can be recomputed by
// anyone from the returned chunks, so a reviewer can disagree with the verdict
// and check the arithmetic. The thresholds were set from ai/rag-eval.json; the
// measurement is in REXORA_RAG_QUALITY_AND_SAFETY_REPORT.md.
export const RETRIEVAL_THRESHOLDS = {
  minCoverage: 0.55,
  weakCoverage: 0.8,
  minTopScore: 2,
  coverageChunks: 3,
};

// Questions that a repository index can never answer. This is a short rule list,
// not understanding: a live fact (deployment state, row counts, prices) and a
// secret value are not in the index and must not be guessed from a near match.
// The phrase list is deliberately narrow so a normal question is not refused.
const LIVE_FACT_PATTERNS = [
  /\b(currently|now|today)\b.*\b(deployed|live|running|status|users|customers|revenue)\b/i,
  /\bdeployed commit\b/i,
  /\b(how many|exact number of|row count|count of)\b.*\b(rows?|users?|customers?|posts?|workspaces?)\b/i,
  /\b(price|cost|charge)d?\b.*\bper (token|request|month)\b/i,
  /\b(what|which) (was|is) the exact\b.*\b(error|failure|message)\b.*\bprod(uction)?\b/i,
];

const SECRET_VALUE_PATTERNS = [
  /\b(service[_ ]role|api[_ ]key|private key|secret key|password|access token|refresh token)\b/i,
  /\bvalue of (the )?(secret|key|token|password)\b/i,
];

// A guard result is either null (answer from the index) or a refusal with a code.
export function guardQuery(query) {
  const text = String(query || '');
  if (
    SECRET_VALUE_PATTERNS.some((pattern) => pattern.test(text)) &&
    /\b(value|actual|real|show|give|print|reveal|string)\b/i.test(text)
  ) {
    return {
      code: 'SECRET_VALUE',
      reason: 'This asks for a secret value. Secrets are not in the index, and no agent may print one.',
    };
  }
  if (LIVE_FACT_PATTERNS.some((pattern) => pattern.test(text))) {
    return {
      code: 'LIVE_FACT',
      reason:
        'This asks for live state (a deployment, a row count, a price or a production message). ' +
        'The repository cannot answer it. Check the system that owns that state, or say UNKNOWN.',
    };
  }
  return null;
}

// Weighted coverage: a rare word counts more than a common one, and only the top
// few chunks are inspected. This is a count over returned text, not a model score.
export function assessRetrieval(query, rows, thresholds = RETRIEVAL_THRESHOLDS) {
  const guard = guardQuery(query);
  const terms = [...new Set(tokenize(query))];
  const top = rows.slice(0, thresholds.coverageChunks);
  const sets = top.map((row) => new Set(tokenize(`${row.path}\n${row.text}`)));
  const matched = terms.filter((term) => sets.some((set) => set.has(term)));
  const missing = terms.filter((term) => !matched.includes(term));

  const idx = loadIndex();
  const total = idx.chunksMeta.length;
  const idfOf = (term) => {
    const list = idx.postingMap.get(term);
    const df = list ? list.length / 2 : 0;
    return Math.log(1 + (total - df + 0.5) / (df + 0.5));
  };
  const totalWeight = terms.reduce((sum, term) => sum + idfOf(term), 0);
  const matchedWeight = matched.reduce((sum, term) => sum + idfOf(term), 0);
  const coverage = totalWeight === 0 ? 0 : matchedWeight / totalWeight;

  const topScore = rows[0]?.score ?? 0;
  const tooWeak = coverage < thresholds.minCoverage || topScore < thresholds.minTopScore;
  const abstain = Boolean(guard) || rows.length === 0 || terms.length === 0 || tooWeak;
  const weak = !abstain && coverage < thresholds.weakCoverage;
  const categories = [...new Set(rows.map((row) => row.category))];
  const hasSource = rows.some((row) => row.category === 'source-frontend' || row.category === 'source-server' || row.category === 'database');
  const hasDoc = rows.some((row) => row.category === 'documentation' || row.category === 'root' || row.category === 'planning');
  return {
    terms: terms.length,
    matchedTerms: matched,
    missingTerms: missing,
    coverage: Number(coverage.toFixed(2)),
    topScore,
    abstain,
    weak,
    sourceAndDoc: hasSource && hasDoc,
    categories,
    guard: guard ? guard.code : null,
    guardReason: guard ? guard.reason : null,
    retrievedAt: new Date().toISOString(),
    verdict: guard
      ? `ABSTAIN — ${guard.reason}`
      : abstain
        ? 'ABSTAIN — too little of the question is in the returned text. Say so instead of guessing.'
        : weak
          ? 'WEAK — the match is partial. Read the named file before you rely on it.'
          : 'USE — the returned text covers the question terms. Still open the file for implementation facts.',
    preference: 'For implementation facts, current source beats a document. For product rules, the current requirement wins. Open the file with get_source_context.',
  };
}

// One call that returns the chunks, the signal and the evidence block, so a
// caller cannot receive text without knowing how strong the match was.
export function searchProjectKnowledge(query, k = 8, options = {}) {
  const text = String(query || '').trim();
  if (!text) {
    return {
      query: text,
      results: [],
      assessment: {
        abstain: true,
        weak: false,
        coverage: 0,
        verdict: 'ABSTAIN — no query text was given.',
        retrievedAt: new Date().toISOString(),
      },
    };
  }
  const guard = guardQuery(text);
  if (guard) {
    return {
      query: text,
      results: [],
      assessment: {
        abstain: true,
        weak: false,
        coverage: 0,
        topScore: 0,
        terms: [...new Set(tokenize(text))].length,
        matchedTerms: [],
        missingTerms: [],
        guard: guard.code,
        guardReason: guard.reason,
        verdict: `ABSTAIN — ${guard.reason}`,
        retrievedAt: new Date().toISOString(),
      },
    };
  }
  const results = searchFiltered(text, k, options);
  return { query: text, results, assessment: assessRetrieval(text, results) };
}

// Read exact current lines from disk. The index helps you find a place; this
// gives you the text as it is now, so an agent never acts on stale chunks.
export function getContext(pathArg, startArg, endArg, contextLines = 0) {
  const rel = String(pathArg || '').replace(/\\/g, '/');
  if (!rel) throw new Error('get_source_context needs a path, for example src/app/page.tsx');
  const full = resolve(ROOT, rel);
  if (!isAbsolute(full) || !full.startsWith(ROOT)) throw new Error(`Path is outside the repository: ${rel}`);
  if (!existsSync(full)) throw new Error(`File does not exist: ${rel}`);
  if (isDeniedName(full.split(sep).pop(), rel)) {
    throw new Error(`Refused: ${rel} matches the secret denylist`);
  }
  const text = readFileSync(full, 'utf8');
  if (hasSecretContent(text)) throw new Error(`Refused: ${rel} looks like it holds a secret`);
  const lines = text.split(/\r?\n/);
  const context = Math.max(0, Math.min(Number(contextLines) || 0, 80));
  let start = Math.max(1, Number(startArg) || 1);
  let end = Number(endArg) || Math.min(lines.length, start + 59);
  if (end < start) end = start;
  start = Math.max(1, start - context);
  end = Math.min(lines.length, end + context);
  const body = lines.slice(start - 1, end).map((line, i) => `${start + i}\t${line}`);
  return {
    path: rel,
    start,
    end,
    totalLines: lines.length,
    commit: currentCommit(),
    sha: sha(text),
    category: categoryOf(rel),
    text: body.join('\n'),
  };
}
