#!/usr/bin/env node
/**
 * REXORA skill-knowledge consolidation.
 *
 * Problem: the same skill libraries are installed many times (project, user
 * profile, agent-specific config). That wastes disk, splits the truth, and
 * makes agents disagree about which skills exist.
 *
 * This tool keeps ONE canonical skill store per machine and links every
 * other expected location to it with a Windows directory junction. Every
 * agent still finds skills at the path it expects, but there is one copy.
 *
 * Safety:
 *   - Dry run by default. Nothing changes without --apply.
 *   - Full backup of every store before any deletion.
 *   - Junction targets are verified before and after the change.
 *   - Never deletes the canonical store.
 *
 * Usage:
 *   node scripts/skills-consolidate.mjs            # plan only
 *   node scripts/skills-consolidate.mjs --apply    # execute
 *   node scripts/skills-consolidate.mjs --json     # machine output
 */

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const home = os.homedir();
const argv = new Set(process.argv.slice(2));
const APPLY = argv.has('--apply');
const JSON_ONLY = argv.has('--json');

/** One canonical store for the whole machine. */
const CANONICAL = process.env.REXORA_SKILL_HOME || path.join(home, '.agents', 'skills');

/** Every location an agent may look for skills. */
const STORES = [
  { id: 'canonical', label: 'User-wide shared store (~/.agents/skills)', dir: CANONICAL },
  {
    id: 'claude',
    label: 'Claude Code / Freebuff user skills (~/.claude/skills)',
    dir: path.join(home, '.claude', 'skills'),
  },
  {
    id: 'opencode',
    label: 'OpenCode global skills (~/.config/opencode/skills)',
    dir: path.join(home, '.config', 'opencode', 'skills'),
  },
  {
    id: 'gemini',
    label: 'Gemini CLI / Antigravity skills (~/.gemini/skills)',
    dir: path.join(home, '.gemini', 'skills'),
  },
  { id: 'kiro', label: 'Kiro skills (~/.kiro/skills)', dir: path.join(home, '.kiro', 'skills') },
  {
    id: 'project',
    label: 'Project store (<repo>/.agents/skills)',
    dir: path.join(projectRoot, '.agents', 'skills'),
  },
  {
    id: 'project-opencode',
    label: 'Project OpenCode skills (<repo>/.opencode/skill)',
    dir: path.join(projectRoot, '.opencode', 'skill'),
  },
  {
    id: 'freebuff',
    label: 'Freebuff project skills (<repo>/.freebuff/skills)',
    dir: path.join(projectRoot, '.freebuff', 'skills'),
  },
];

const SKIP_NAMES = new Set(['(home)', '[skill]', '.DS_Store', '.git', 'node_modules']);

function isJunction(dir) {
  try {
    const st = fs.lstatSync(dir);
    if (st.isSymbolicLink()) return true;
    // A Windows junction resolves to a different real path than its own name.
    const real = fs.realpathSync(dir);
    return path.resolve(real).toLowerCase() !== path.resolve(dir).toLowerCase();
  } catch {
    return false;
  }
}

function junctionTarget(dir) {
  try {
    return fs.realpathSync(dir);
  } catch {
    return null;
  }
}

function walk(dir, acc = { files: 0, bytes: 0 }) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return acc;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (entry.isFile()) {
      acc.files += 1;
      try {
        acc.bytes += fs.statSync(full).size;
      } catch {
        /* ignore */
      }
    }
  }
  return acc;
}

function hashFile(file) {
  try {
    return createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  } catch {
    return null;
  }
}

function listSkills(dir) {
  if (!fs.existsSync(dir)) return null;
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return null;
  }
  const skills = new Map();
  for (const entry of entries) {
    if (SKIP_NAMES.has(entry.name)) continue;
    if (!entry.isDirectory() && !entry.isSymbolicLink()) continue;
    const full = path.join(dir, entry.name);
    const skillFile = path.join(full, 'SKILL.md');
    const hasSkill = fs.existsSync(skillFile);
    const stats = walk(full);
    skills.set(entry.name, {
      name: entry.name,
      dir: full,
      hasSkill,
      skillHash: hasSkill ? hashFile(skillFile) : null,
      mtime: (() => {
        try {
          return fs.statSync(hasSkill ? skillFile : full).mtimeMs;
        } catch {
          return 0;
        }
      })(),
      files: stats.files,
      bytes: stats.bytes,
    });
  }
  return skills;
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

function timestamp() {
  return new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
}

function backup(store, root) {
  const target = path.join(root, store.id);
  fs.mkdirSync(root, { recursive: true });
  fs.cpSync(store.dir, target, { recursive: true, force: true, dereference: false });
  return target;
}

function removeDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
}

function makeJunction(link, target) {
  // Node quotes arguments that contain spaces. Do not add quotes here.
  const out = spawnSync('cmd', ['/c', 'mklink', '/J', link, target], { encoding: 'utf8' });
  if (out.status !== 0) {
    throw new Error(`mklink failed for ${link}: ${out.stdout || out.stderr}`);
  }
}

function main() {
  const inventory = [];
  for (const store of STORES) {
    const exists = fs.existsSync(store.dir);
    const linked = exists ? isJunction(store.dir) : false;
    const skills = exists ? listSkills(store.dir) : null;
    inventory.push({
      ...store,
      exists,
      linked,
      realPath: exists ? junctionTarget(store.dir) : null,
      skillCount: skills ? skills.size : 0,
      totalFiles: skills ? [...skills.values()].reduce((n, s) => n + s.files, 0) : 0,
      totalBytes: skills ? [...skills.values()].reduce((n, s) => n + s.bytes, 0) : 0,
    });
  }

  const byId = Object.fromEntries(inventory.map((s) => [s.id, s]));
  const canonicalSkills = listSkills(CANONICAL) || new Map();

  // Plan the union: which skills must move into the canonical store, and which
  // canonical copies are older than a store copy and must be upgraded.
  const toAdd = [];
  const toUpgrade = [];
  const conflicts = [];
  for (const store of inventory) {
    if (store.id === 'canonical' || !store.exists || store.linked) continue;
    const skills = listSkills(store.dir) || new Map();
    for (const [name, skill] of skills) {
      const existing = canonicalSkills.get(name);
      if (!existing) {
        if (!toAdd.some((s) => s.name === name))
          toAdd.push({ name, from: store.id, bytes: skill.bytes });
      } else if (skill.skillHash && existing.skillHash && skill.skillHash !== existing.skillHash) {
        const newer = skill.mtime > existing.mtime ? store.id : 'canonical';
        conflicts.push({
          name,
          store: store.id,
          newerSource: newer,
          canonicalNewer: newer === 'canonical',
        });
        if (newer !== 'canonical' && !toUpgrade.some((s) => s.name === name)) {
          toUpgrade.push({ name, from: store.id, replacesNewerSource: false });
        }
      }
    }
  }

  // Locations every agent already uses. They get a junction even when the
  // folder is absent, so each agent finds skills at the path it expects.
  const ALWAYS_LINK = new Set(['claude', 'opencode', 'gemini', 'kiro', 'project']);
  const toLink = inventory.filter(
    (s) => s.id !== 'canonical' && !s.linked && (s.exists || ALWAYS_LINK.has(s.id)),
  );
  const savings = toLink.reduce((n, s) => n + s.totalBytes, 0);

  const plan = {
    generatedAt: new Date().toISOString(),
    apply: APPLY,
    canonical: {
      path: CANONICAL,
      exists: byId.canonical.exists,
      skills: byId.canonical.skillCount,
      bytes: byId.canonical.totalBytes,
    },
    stores: inventory.map((s) => ({
      id: s.id,
      label: s.label,
      path: s.dir,
      exists: s.exists,
      linked: s.linked,
      realPath: s.realPath,
      skills: s.skillCount,
      bytes: s.totalBytes,
      humanBytes: human(s.totalBytes),
    })),
    merge: {
      skillsToAdd: toAdd.length,
      sizeToAdd: toAdd.reduce((n, s) => n + s.bytes, 0),
      skillsToUpgrade: toUpgrade.length,
      conflicts,
    },
    replaceWithJunction: toLink.map((s) => ({ id: s.id, path: s.dir, bytes: s.totalBytes })),
    estimatedSavingsBytes: savings,
    estimatedSavings: human(savings),
  };

  if (!APPLY) {
    if (JSON_ONLY) {
      process.stdout.write(JSON.stringify(plan, null, 2) + '\n');
      return;
    }
    console.log('REXORA skill consolidation — PLAN (nothing changed)\n');
    console.log(`Canonical store: ${CANONICAL}`);
    console.log(`  skills: ${plan.canonical.skills}  size: ${human(plan.canonical.bytes)}\n`);
    console.log('Stores found:');
    for (const s of plan.stores) {
      const state = !s.exists
        ? 'missing'
        : s.linked
          ? `junction -> ${s.realPath}`
          : 'real directory';
      console.log(
        `  ${s.id.padEnd(18)} ${String(s.skills).padStart(4)} skills  ${s.humanBytes.padStart(8)}  ${state}`,
      );
    }
    console.log(
      `\nSkills to merge into canonical: ${plan.merge.skillsToAdd} (${human(plan.merge.sizeToAdd)})`,
    );
    console.log(`Canonical copies to upgrade to a newer version: ${plan.merge.skillsToUpgrade}`);
    console.log(`Conflicting versions (same name, different SKILL.md): ${conflicts.length}`);
    console.log(`Stores to replace with a junction: ${plan.replaceWithJunction.length}`);
    console.log(`Estimated duplicate space removed: ${plan.estimatedSavings}`);
    console.log('\nRun with --apply to execute.');
    return;
  }

  // ---- APPLY ----
  const backupRoot = path.join(os.tmpdir(), `rexora-skills-backup-${timestamp()}`);
  const report = { ...plan, backupRoot, backups: [], merged: [], linked: [], errors: [] };

  console.log(`Backup root: ${backupRoot}`);
  for (const store of inventory) {
    if (store.id === 'canonical' || !store.exists || store.linked) continue;
    try {
      const dest = backup(store, backupRoot);
      report.backups.push({ id: store.id, path: store.dir, backup: dest });
      console.log(`  backed up ${store.id} -> ${dest}`);
    } catch (error) {
      report.errors.push({ step: 'backup', id: store.id, error: String(error) });
      console.error(`  BACKUP FAILED for ${store.id}: ${error}`);
      process.stdout.write(JSON.stringify(report, null, 2) + '\n');
      process.exitCode = 1;
      return;
    }
  }

  fs.mkdirSync(CANONICAL, { recursive: true });

  // Merge: copy skills the canonical store does not have, then upgrade the
  // canonical copy when another store holds a newer version of the same skill.
  for (const store of inventory) {
    if (store.id === 'canonical' || !store.exists || store.linked) continue;
    const skills = listSkills(store.dir) || new Map();
    for (const [name, skill] of skills) {
      const destDir = path.join(CANONICAL, name);
      if (!fs.existsSync(destDir)) {
        try {
          fs.cpSync(skill.dir, destDir, { recursive: true, force: true, dereference: true });
          report.merged.push({ name, from: store.id });
        } catch (error) {
          report.errors.push({ step: 'merge', name, from: store.id, error: String(error) });
        }
        continue;
      }
      const canonicalSkill = canonicalSkills.get(name);
      const differs =
        skill.skillHash &&
        canonicalSkill?.skillHash &&
        skill.skillHash !== canonicalSkill.skillHash;
      if (!differs || !(skill.mtime > (canonicalSkill?.mtime || 0))) continue;
      try {
        removeDir(destDir);
        fs.cpSync(skill.dir, destDir, { recursive: true, force: true, dereference: true });
        report.merged.push({ name, from: store.id, upgraded: true });
      } catch (error) {
        report.errors.push({ step: 'upgrade', name, from: store.id, error: String(error) });
      }
    }
  }
  const upgraded = report.merged.filter((m) => m.upgraded).length;
  console.log(
    `  merged ${report.merged.length - upgraded} new skills and upgraded ${upgraded} to a newer version`,
  );

  // Replace every other store with a junction to the canonical store.
  for (const store of toLink) {
    try {
      fs.mkdirSync(path.dirname(store.dir), { recursive: true });
      removeDir(store.dir);
      makeJunction(store.dir, CANONICAL);
      const target = junctionTarget(store.dir);
      const ok =
        target && path.resolve(target).toLowerCase() === path.resolve(CANONICAL).toLowerCase();
      report.linked.push({ id: store.id, path: store.dir, target, verified: Boolean(ok) });
      console.log(`  ${ok ? 'linked' : 'LINK MISMATCH'} ${store.id}: ${store.dir} -> ${target}`);
      if (!ok)
        report.errors.push({ step: 'link', id: store.id, error: `target mismatch: ${target}` });
    } catch (error) {
      report.errors.push({ step: 'link', id: store.id, error: String(error) });
      console.error(`  LINK FAILED for ${store.id}: ${error}`);
    }
  }

  const finalCanonical = listSkills(CANONICAL) || new Map();
  report.final = {
    canonicalSkills: finalCanonical.size,
    canonicalBytes: human([...finalCanonical.values()].reduce((n, s) => n + s.bytes, 0)),
  };
  console.log(
    `\nCanonical store now holds ${report.final.canonicalSkills} skills (${report.final.canonicalBytes}).`,
  );
  if (report.errors.length) {
    console.error(`\n${report.errors.length} error(s). Backup kept at ${backupRoot}`);
    process.exitCode = 1;
  } else {
    console.log(`\nNo errors. Rollback: copy the folders back from ${backupRoot}`);
  }

  const outDir = path.join(projectRoot, 'ai');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, 'skills-consolidation.json'),
    JSON.stringify(report, null, 2) + '\n',
  );
  console.log(`Report: ai/skills-consolidation.json`);
}

main();
