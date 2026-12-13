#!/usr/bin/env node
// Inventory the working folder so a cleanup decision rests on measurements, not names.
//
//   npm run repo:inventory
//
// For each top-level entry it reports: size, file count, tracked file count, newest
// file date, last git commit date, whether it is ignored, and exact duplicate
// groups found inside it. It writes ai/repo-inventory.json and prints the summary.
//
// It does not delete anything. A person or an agent reads the report, then acts.

import { readdirSync, statSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { join, dirname, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const SKIP_ALWAYS = new Set(['.git', 'node_modules', '.next', '.rag', '.factory', '.org', 'test-results']);
const HASH_LIMIT = 2 * 1024 * 1024; // hash files up to 2 MB for duplicate detection

function git(args) {
  const result = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return result.status === 0 ? String(result.stdout) : '';
}

function walk(dir, seen, visit) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (SKIP_ALWAYS.has(entry.name)) continue;
    const full = join(dir, entry.name);
    let stat;
    try {
      stat = statSync(full);
    } catch {
      continue;
    }
    if (entry.isDirectory()) {
      walk(full, seen, visit);
      continue;
    }
    if (!entry.isFile()) continue;
    seen.size += stat.size;
    seen.files += 1;
    if (stat.mtimeMs > seen.newest) seen.newest = stat.mtimeMs;
    visit(full, stat);
  }
}

function hashFile(file) {
  try {
    return createHash('sha256').update(readFileSync(file)).digest('hex');
  } catch {
    return null;
  }
}

const top = readdirSync(ROOT, { withFileTypes: true })
  .filter((entry) => !SKIP_ALWAYS.has(entry.name))
  .map((entry) => entry.name);

const byHash = new Map();
const report = [];

for (const name of top) {
  const full = join(ROOT, name);
  let stat;
  try {
    stat = statSync(full);
  } catch {
    continue;
  }
  const seen = { size: 0, files: 0, newest: 0 };
  const visit = (file, fileStat) => {
    if (fileStat.size > 0 && fileStat.size <= HASH_LIMIT) {
      const digest = hashFile(file);
      if (!digest) return;
      let group = byHash.get(digest);
      if (!group) {
        group = [];
        byHash.set(digest, group);
      }
      group.push(relative(ROOT, file));
    }
  };
  if (stat.isDirectory()) walk(full, seen, visit);
  else {
    seen.size = stat.size;
    seen.files = 1;
    seen.newest = stat.mtimeMs;
    visit(full, stat);
  }
  const tracked = git(['ls-files', '--', name]).trim().split('\n').filter(Boolean).length;
  const lastCommit = git(['log', '-1', '--format=%cs', '--', name]).trim() || null;
  const ignored = git(['check-ignore', '-q', '--', name]).length > 0 || spawnSync('git', ['check-ignore', '-q', '--', name], { cwd: ROOT }).status === 0;
  report.push({
    path: name,
    kind: stat.isDirectory() ? 'directory' : 'file',
    bytes: seen.size,
    files: seen.files,
    trackedFiles: tracked,
    newestFile: seen.newest ? new Date(seen.newest).toISOString().slice(0, 10) : null,
    lastCommit,
    ignored,
  });
}

const duplicates = [...byHash.entries()]
  .filter(([, files]) => files.length > 1)
  .map(([sha256, files]) => ({ sha256: sha256.slice(0, 16), count: files.length, files }))
  .sort((a, b) => b.count - a.count)
  .slice(0, 60);

report.sort((a, b) => b.bytes - a.bytes);
const totalBytes = report.reduce((sum, entry) => sum + entry.bytes, 0);

const output = {
  measuredAt: new Date().toISOString(),
  commit: git(['rev-parse', '--short', 'HEAD']).trim(),
  trackedFiles: git(['ls-files']).trim().split('\n').filter(Boolean).length,
  totalBytes,
  entries: report,
  duplicateGroups: duplicates,
};
writeFileSync(join(ROOT, 'ai', 'repo-inventory.json'), `${JSON.stringify(output, null, 2)}\n`);

const mb = (bytes) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;
console.log(`Inventory — ${output.trackedFiles} tracked files, ${mb(totalBytes)} in ${report.length} top-level entries`);
console.log('');
console.log('| Entry | Size | Files | Tracked | Newest | Last commit | Ignored |');
console.log('| :-- | --: | --: | --: | :-- | :-- | :-- |');
for (const entry of report) {
  console.log(
    `| ${entry.path} | ${mb(entry.bytes)} | ${entry.files} | ${entry.trackedFiles} | ${entry.newestFile || '-'} | ${entry.lastCommit || '-'} | ${entry.ignored ? 'yes' : 'no'} |`,
  );
}
console.log('');
console.log(`Exact duplicate content groups (top ${duplicates.length}): ${duplicates.length}`);
for (const group of duplicates.slice(0, 15)) {
  console.log(`  ${group.sha256} x${group.count}: ${group.files.slice(0, 4).join(', ')}${group.files.length > 4 ? ', …' : ''}`);
}
console.log('\nwritten: ai/repo-inventory.json');
