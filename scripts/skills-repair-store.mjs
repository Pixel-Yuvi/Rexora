#!/usr/bin/env node
/**
 * Rebuild the canonical skill store from a consolidation backup.
 *
 * A consolidation run can leave the canonical store holding links into a store
 * it later removes. This tool rebuilds the canonical store from real copies:
 * for every skill name it picks the copy with the most content (newest
 * SKILL.md breaks a tie) and copies it in.
 *
 * Usage:
 *   node scripts/skills-repair-store.mjs <backupRoot>            # plan
 *   node scripts/skills-repair-store.mjs <backupRoot> --apply
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
const APPLY = args.includes('--apply');
const backupRoot = args.find((a) => !a.startsWith('--'));
const CANONICAL = process.env.REXORA_SKILL_HOME || path.join(os.homedir(), '.agents', 'skills');

if (!backupRoot || !fs.existsSync(backupRoot)) {
  console.error('Usage: node scripts/skills-repair-store.mjs <backupRoot> [--apply]');
  process.exit(1);
}

function isRealDir(dir) {
  try {
    const st = fs.lstatSync(dir);
    if (st.isSymbolicLink()) return false;
    const real = fs.realpathSync(dir);
    return path.resolve(real).toLowerCase() === path.resolve(dir).toLowerCase();
  } catch {
    return false;
  }
}

function measure(dir) {
  let files = 0;
  let bytes = 0;
  const stack = [dir];
  while (stack.length) {
    const current = stack.pop();
    let entries;
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      const full = path.join(current, entry.name);
      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) stack.push(full);
      else if (entry.isFile()) {
        files += 1;
        try {
          bytes += fs.statSync(full).size;
        } catch {
          /* ignore */
        }
      }
    }
  }
  return { files, bytes };
}

function mtimeOf(dir) {
  try {
    const skill = path.join(dir, 'SKILL.md');
    return fs.statSync(fs.existsSync(skill) ? skill : dir).mtimeMs;
  } catch {
    return 0;
  }
}

function human(bytes) {
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(value >= 10 || unit === 0 ? 0 : 1)} ${units[unit]}`;
}

const backups = fs
  .readdirSync(backupRoot, { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .map((e) => path.join(backupRoot, e.name));

const best = new Map();
for (const backup of backups) {
  for (const entry of fs.readdirSync(backup, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const dir = path.join(backup, entry.name);
    if (!isRealDir(dir)) continue;
    const stats = measure(dir);
    if (stats.files === 0) continue;
    const candidate = { dir, backup: path.basename(backup), mtime: mtimeOf(dir), ...stats };
    const current = best.get(entry.name);
    const better =
      !current ||
      candidate.bytes > current.bytes ||
      (candidate.bytes === current.bytes && candidate.mtime > current.mtime);
    if (better) best.set(entry.name, candidate);
  }
}

const totalBytes = [...best.values()].reduce((n, s) => n + s.bytes, 0);
console.log(`Backups: ${backups.length}`);
console.log(`Skills with real content: ${best.size} (${human(totalBytes)})`);

if (!APPLY) {
  console.log('Run with --apply to rebuild the canonical store.');
  process.exit(0);
}

fs.mkdirSync(CANONICAL, { recursive: true });
let written = 0;
let replaced = 0;
const errors = [];
for (const [name, candidate] of best) {
  const dest = path.join(CANONICAL, name);
  try {
    if (fs.existsSync(dest) || fs.lstatSync(dest, { throwIfNoEntry: false })) {
      fs.rmSync(dest, { recursive: true, force: true, maxRetries: 2 });
      replaced += 1;
    }
    fs.cpSync(candidate.dir, dest, { recursive: true, force: true, dereference: true });
    written += 1;
  } catch (error) {
    errors.push({ name, error: String(error) });
  }
}

const final = measure(CANONICAL);
console.log(
  `Wrote ${written} skills (${replaced} replaced). Canonical now ${human(final.bytes)} in ${final.files} files.`,
);
if (errors.length) {
  console.error(`Errors: ${errors.length}`);
  for (const e of errors.slice(0, 10)) console.error(`  ${e.name}: ${e.error}`);
  process.exitCode = 1;
}
