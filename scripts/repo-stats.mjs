#!/usr/bin/env node

/**
 * Counts the things the README quotes, so every number has a source.
 *
 *   node scripts/repo-stats.mjs
 *
 * Nothing here talks to the network. Missing files are reported as 0 instead of
 * crashing, so the script still runs on a fresh clone before the first build.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const root = process.cwd();
const rel = (p) => relative(root, p).split('\\').join('/');

function walk(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(path));
    else out.push(path);
  }
  return out;
}

function read(path) {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return '';
  }
}

function countMatches(text, pattern) {
  const m = text.match(pattern);
  return m ? m.length : 0;
}

function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} kB`;
}

// ── Screens ────────────────────────────────────────────────────────────────
const pageFiles = walk('src/app').filter((p) => p.endsWith('page.tsx'));
const workspacePages = pageFiles.filter((p) => p.includes('[workspaceSlug]'));

const routePaths = pageFiles.map((p) => {
  const dir = rel(p).replace(/^src\/app/, '').replace(/\/page\.tsx$/, '');
  return dir === '' ? '/' : dir;
});

// ── API ────────────────────────────────────────────────────────────────────
const routeFiles = existsSync('server/src/routes')
  ? readdirSync('server/src/routes').filter((f) => f.endsWith('.ts') && f !== 'v1Router.ts')
  : [];
const endpoints = routeFiles.reduce(
  (n, file) =>
    n + countMatches(read(join('server/src/routes', file)), /(Routes|router)\.(get|post|put|patch|delete)\(/g),
  0,
);
const controllers = existsSync('server/src/controllers')
  ? readdirSync('server/src/controllers').filter((f) => f.endsWith('.ts')).length
  : 0;

// ── Database ───────────────────────────────────────────────────────────────
const migrationFiles = existsSync('supabase/migrations')
  ? readdirSync('supabase/migrations').filter((f) => f.endsWith('.sql'))
  : [];
const tableNames = new Set();
for (const file of migrationFiles) {
  const sql = read(join('supabase/migrations', file));
  for (const m of sql.matchAll(/CREATE TABLE (?:IF NOT EXISTS )?public\.([a-z0-9_]+)/gi)) {
    tableNames.add(m[1]);
  }
}

// ── Tests ──────────────────────────────────────────────────────────────────
const suiteFiles = existsSync('server/src/__tests__')
  ? readdirSync('server/src/__tests__').filter((f) => f.endsWith('.test.ts'))
  : [];
const testCases = suiteFiles.reduce(
  (n, file) => n + countMatches(read(join('server/src/__tests__', file)), /\b(?:it|test)\(/g),
  0,
);
const e2eFiles = existsSync('e2e') ? readdirSync('e2e').filter((f) => f.endsWith('.spec.ts')) : [];

// ── Docs ───────────────────────────────────────────────────────────────────
const docFiles = walk('docs').filter((p) => p.endsWith('.md'));
const rootDocs = readdirSync('.')
  .filter((f) => f.endsWith('.md'))
  .map((f) => join('.', f));

// ── Size ───────────────────────────────────────────────────────────────────
const codeFiles = [...walk('src'), ...walk('server/src')].filter((p) =>
  ['.ts', '.tsx'].includes(extname(p)),
);
const linesOfCode = codeFiles.reduce((n, p) => n + read(p).split('\n').length, 0);

// ── Last build ─────────────────────────────────────────────────────────────
let buildRoutes = [];
const manifestPath = '.next/app-build-manifest.json';
if (existsSync(manifestPath)) {
  try {
    const manifest = JSON.parse(read(manifestPath));
    buildRoutes = Object.entries(manifest.pages)
      .filter(([route]) => !route.endsWith('/route') && route !== '/layout')
      .map(([route, files]) => {
        const unique = [...new Set(files.filter((f) => f.startsWith('static/')))];
        const bytes = unique.reduce((n, f) => {
          try {
            return n + statSync(join('.next', f)).size;
          } catch {
            return n;
          }
        }, 0);
        return { route, bytes };
      })
      .filter((r) => r.bytes > 0)
      .sort((a, b) => b.bytes - a.bytes);
  } catch {
    buildRoutes = [];
  }
}

// ── Git ────────────────────────────────────────────────────────────────────
function git(args) {
  try {
    return execFileSync('git', args, { encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
}
const commitCount = git(['rev-list', '--count', 'HEAD']) || '0';
const firstCommitDate = git(['log', '--reverse', '--format=%ad', '--date=short']).split('\n')[0] || '';
const lastCommitDate = git(['log', '-1', '--format=%ad', '--date=short']) || '';

// ── Output ─────────────────────────────────────────────────────────────────
const rows = [
  ['Workspace screens', workspacePages.length, 'src/app/app/[workspaceSlug]/**/page.tsx'],
  ['Pages in total', pageFiles.length, 'src/app/**/page.tsx'],
  ['API endpoints', endpoints, 'server/src/routes/*.ts, one per .get/.post/.put/.patch/.delete'],
  ['Route files', routeFiles.length, 'server/src/routes/*.ts (v1Router excluded)'],
  ['Controllers', controllers, 'server/src/controllers/*.ts'],
  ['Tables', tableNames.size, 'CREATE TABLE in supabase/migrations/*.sql'],
  ['Migrations', migrationFiles.length, 'supabase/migrations/*.sql'],
  ['Test suites', suiteFiles.length, 'server/src/__tests__/*.test.ts'],
  ['Test cases', testCases, 'it( and test( in those suites'],
  ['E2E specs', e2eFiles.length, 'e2e/*.spec.ts'],
  ['Docs pages', docFiles.length, 'docs/**/*.md'],
  ['Files at the root', rootDocs.length, '*.md'],
  ['Lines of TypeScript', linesOfCode.toLocaleString('en-US'), 'src and server/src, .ts and .tsx'],
  ['Commits', commitCount, 'git rev-list --count HEAD'],
];

const width = Math.max(...rows.map((r) => r[0].length));
console.log('Rexora repository stats');
console.log(`generated ${new Date().toISOString().slice(0, 10)} by scripts/repo-stats.mjs`);
if (firstCommitDate) console.log(`history ${firstCommitDate} .. ${lastCommitDate}`);
console.log('');
for (const [label, value, source] of rows) {
  console.log(`${label.padEnd(width)}  ${String(value).padStart(7, ' ')}   ${source}`);
}

if (buildRoutes.length) {
  console.log('');
  console.log('Routes with the most chunk bytes, uncompressed (last local build, .next/app-build-manifest.json)');
  for (const { route, bytes } of buildRoutes.slice(0, 5)) {
    console.log(`  ${formatKb(bytes).padStart(9, ' ')}  ${route}`);
  }
}

console.log('');
console.log('Screens found:');
for (const route of routePaths.sort()) console.log(`  ${route}`);
