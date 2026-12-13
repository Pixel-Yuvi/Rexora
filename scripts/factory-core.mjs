#!/usr/bin/env node
// Factory gate for this repository.
//
// One agent does the work and submits a claim: the files it touched and a short
// note. A different agent re-runs the checks on that same tree and records a
// verdict. The gate then approves the claim when enough distinct agents agree.
// No agent can approve its own claim, and a later file edit breaks the claim.
//
// Raw claims live in .factory/ (Git ignores it). The readable history is
// planning/FACTORY_LEDGER.md.

import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
  readdirSync,
  appendFileSync,
  statSync,
} from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { join, relative, sep } from 'node:path';
import { ROOT, ensureFresh } from './rag-core.mjs';

export const FACTORY_DIR = join(ROOT, '.factory');
const CLAIMS_DIR = join(FACTORY_DIR, 'claims');
const LEDGER_MD = join(ROOT, 'planning', 'FACTORY_LEDGER.md');

const QUORUM = Math.max(1, Number(process.env.FACTORY_QUORUM) || 2);
const DEFAULT_CHECKS = ['typecheck', 'lint', 'tests'];

const ANSI = /\u001b\[[0-9;]*m/g;

function tailLines(text, count = 8) {
  const lines = String(text || '')
    .replace(ANSI, '')
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0);
  return lines.slice(-count).join('\n');
}

function runCommand(cmd, args, timeout) {
  const started = Date.now();
  const result = spawnSync([cmd, ...args].join(' '), {
    cwd: ROOT,
    shell: true,
    encoding: 'utf8',
    timeout,
    maxBuffer: 64 * 1024 * 1024,
  });
  const output = `${result.stdout || ''}${result.stderr || ''}`;
  return {
    ok: result.status === 0,
    ms: Date.now() - started,
    tail: tailLines(output, result.status === 0 ? 4 : 15),
  };
}

function runScriptSyntax() {
  const dir = join(ROOT, 'scripts');
  const started = Date.now();
  const names = existsSync(dir) ? readdirSync(dir).filter((name) => name.endsWith('.mjs')) : [];
  const bad = [];
  for (const name of names) {
    const result = spawnSync(process.execPath, ['--check', join(dir, name)], { encoding: 'utf8' });
    if (result.status !== 0) bad.push(name);
  }
  return {
    ok: bad.length === 0,
    ms: Date.now() - started,
    tail: bad.length === 0 ? `${names.length} scripts parse` : `broken: ${bad.join(', ')}`,
  };
}

const CHECKS = {
  typecheck: () => runCommand('npm', ['run', 'typecheck'], 420000),
  lint: () => runCommand('npm', ['run', 'lint'], 240000),
  tests: () => runCommand('npm', ['run', 'test:server'], 420000),
  build: () => runCommand('npm', ['run', 'build'], 600000),
  rag: () => {
    const built = ensureFresh({ force: true });
    return { ok: true, ms: built.ms, tail: `index: ${built.files} files, ${built.chunks} chunks` };
  },
  scripts: runScriptSyntax,
};

export function listChecks() {
  return Object.keys(CHECKS);
}

function parseChecks(input) {
  const names = (Array.isArray(input) ? input : String(input || '').split(','))
    .map((name) => name.trim())
    .filter(Boolean);
  const wanted = names.length > 0 ? names : DEFAULT_CHECKS;
  for (const name of wanted) {
    if (!CHECKS[name]) {
      throw new Error(`Unknown check "${name}". Use: ${listChecks().join(', ')}`);
    }
  }
  return wanted;
}

function runChecks(names) {
  return names.map((name) => ({ name, ...CHECKS[name]() }));
}

function sha256(file) {
  try {
    return createHash('sha256').update(readFileSync(join(ROOT, file))).digest('hex');
  } catch {
    return null;
  }
}

function fileSnapshot(files) {
  return files.map((file) => {
    const hash = sha256(file);
    return { path: file, sha256: hash, exists: hash !== null };
  });
}

function changedFiles() {
  const result = spawnSync('git', ['status', '--porcelain'], { cwd: ROOT, encoding: 'utf8' });
  if (result.status !== 0) return [];
  const found = new Set();
  for (const line of String(result.stdout || '').split(/\r?\n/)) {
    if (line.length < 4) continue;
    let path = line.slice(3).trim();
    if (path.includes(' -> ')) path = path.split(' -> ').pop();
    path = path.replace(/^"|"$/g, '').split(sep).join('/');
    if (!path || path.startsWith('.factory/')) continue;
    let stat;
    try {
      stat = statSync(join(ROOT, path));
    } catch {
      continue;
    }
    if (!stat.isFile()) continue;
    found.add(path);
  }
  return [...found];
}

function headCommit() {
  const result = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' });
  return result.status === 0 ? String(result.stdout).trim() : 'unknown';
}

function newId() {
  const now = new Date();
  const stamp = now.toISOString().replace(/[-:T]/g, '').slice(0, 14);
  const random = Math.random().toString(16).slice(2, 6);
  return `f-${stamp}-${random}`;
}

function claimPath(id) {
  return join(CLAIMS_DIR, `${id}.json`);
}

export function loadClaim(id) {
  const path = claimPath(id);
  if (!existsSync(path)) throw new Error(`No claim with id ${id}. Run: npm run factory:status`);
  return JSON.parse(readFileSync(path, 'utf8'));
}

function saveClaim(claim) {
  mkdirSync(CLAIMS_DIR, { recursive: true });
  writeFileSync(claimPath(claim.id), JSON.stringify(claim, null, 2) + '\n');
}

export function listClaims() {
  if (!existsSync(CLAIMS_DIR)) return [];
  return readdirSync(CLAIMS_DIR)
    .filter((name) => name.endsWith('.json'))
    .map((name) => JSON.parse(readFileSync(join(CLAIMS_DIR, name), 'utf8')))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

function stamp() {
  const now = new Date();
  return now.toISOString().replace('T', ' ').slice(0, 19);
}

function appendLedger(row) {
  const header =
    '# Factory Ledger\n\n' +
    'Each line is one event in the shared verify loop. `submit` comes from the agent\n' +
    'that changed files. `verdict` comes from a different agent that re-ran the checks.\n' +
    'The gate approves a claim only when enough distinct agents approve it.\n\n' +
    '| Time (UTC) | Claim | Event | Agent | Evidence | State |\n' +
    '| :-- | :-- | :-- | :-- | :-- | :-- |\n';
  mkdirSync(join(ROOT, 'planning'), { recursive: true });
  if (!existsSync(LEDGER_MD)) writeFileSync(LEDGER_MD, header);
  appendFileSync(LEDGER_MD, row + '\n');
}

function summariseChecks(checks) {
  return checks.map((check) => `${check.name}=${check.ok ? 'pass' : 'fail'}`).join(' ') || 'none';
}

export function submitClaim({ agent, task, summary = '', files, checks } = {}) {
  const who = String(agent || '').trim();
  if (!who) throw new Error('Give the agent name. Example: --agent kilo');
  const what = String(task || '').trim();
  if (!what) throw new Error('Give the task in a few words. Example: --task "add theme toggle"');

  const touched = (files && files.length > 0 ? files : changedFiles()).map((file) =>
    String(file).trim().replace(/^\.\//, '').split(sep).join('/'),
  );
  if (touched.length === 0) {
    throw new Error('No changed files found. Pass --files a.ts,b.ts, or edit a file first.');
  }

  const claim = {
    id: newId(),
    agent: who,
    task: what,
    summary: String(summary || '').trim(),
    files: fileSnapshot(touched),
    checks: parseChecks(checks),
    baseCommit: headCommit(),
    createdAt: new Date().toISOString(),
    status: 'open',
    verdicts: [],
    gate: { quorum: QUORUM, reason: 'waiting for another agent', decidedAt: null },
  };
  saveClaim(claim);
  appendLedger(
    `| ${stamp()} | ${claim.id} | submit | ${who} | ${touched.length} file(s), checks: ${claim.checks.join(
      ', ',
    )} | open |`,
  );
  return claim;
}

export function verifyClaim({ id, by, full = false, checks, notes = '' } = {}) {
  const claim = loadClaim(String(id || ''));
  const verifier = String(by || '').trim();
  if (!verifier) throw new Error('Give the verifier name. Example: --by claude');
  if (verifier.toLowerCase() === claim.agent.toLowerCase()) {
    throw new Error('An agent cannot verify its own claim. Use a different agent name.');
  }

  const wanted = full ? parseChecks([...(checks ? parseChecks(checks) : claim.checks), 'build']) : parseChecks(checks || claim.checks);

  const index = ensureFresh({ force: true });
  const results = runChecks(wanted);
  const now = fileSnapshot(claim.files.map((file) => file.path));
  const drift = claim.files
    .filter((file, i) => now[i].sha256 !== file.sha256)
    .map((file) => file.path);
  const missing = now.filter((file) => !file.exists).map((file) => file.path);
  const approved = results.every((check) => check.ok) && drift.length === 0 && missing.length === 0;

  const verdict = {
    by: verifier,
    at: new Date().toISOString(),
    approved,
    ran: results.map((check) => check.name),
    checks: results,
    drift,
    missing,
    notes: String(notes || '').trim(),
    index: { files: index.files, chunks: index.chunks },
  };
  claim.verdicts.push(verdict);
  const gate = evaluate(claim);
  saveClaim(claim);
  appendLedger(
    `| ${stamp()} | ${claim.id} | verdict | ${verifier} | ${summariseChecks(results)}${
      drift.length > 0 ? ` drift=${drift.length}` : ''
    } | ${approved ? 'approved-by-1' : 'rejected'} |`,
  );
  return { claim, verdict, gate };
}

function evaluate(claim) {
  const rejections = claim.verdicts.filter((verdict) => !verdict.approved);
  const approvals = new Set(
    claim.verdicts.filter((verdict) => verdict.approved).map((verdict) => verdict.by.toLowerCase()),
  );
  const before = claim.status;

  if (rejections.length > 0) {
    claim.status = 'rejected';
    claim.gate = {
      quorum: QUORUM,
      reason: `rejected by ${rejections.map((verdict) => verdict.by).join(', ')}: ${rejections[0].checks
        .filter((check) => !check.ok)
        .map((check) => check.name)
        .join(', ') || 'file drift'}`,
      decidedAt: new Date().toISOString(),
    };
  } else if (approvals.size >= QUORUM) {
    claim.status = 'approved';
    claim.gate = {
      quorum: QUORUM,
      reason: `approved by ${[...approvals].join(', ')}`,
      decidedAt: new Date().toISOString(),
    };
  } else {
    claim.status = 'verified';
    claim.gate = {
      quorum: QUORUM,
      reason: `1 of ${QUORUM} approvals. Ask another agent to verify ${claim.id}`,
      decidedAt: null,
    };
  }

  if (claim.status !== before) {
    appendLedger(
      `| ${stamp()} | ${claim.id} | gate | factory | ${claim.gate.reason} | ${claim.status} |`,
    );
  }
  return claim.gate;
}

export function gateClaim(id) {
  const claim = loadClaim(String(id || ''));
  const gate = evaluate(claim);
  saveClaim(claim);
  return { claim, gate };
}

export function factoryStatus(id) {
  if (id) {
    const claim = loadClaim(id);
    return formatClaim(claim);
  }
  const claims = listClaims();
  if (claims.length === 0) {
    return 'No claims yet. An agent runs: npm run factory:submit -- --agent <name> --task "..."';
  }
  const lines = claims.map((claim) => {
    const verdicts = claim.verdicts.map((verdict) => `${verdict.by}:${verdict.approved ? 'yes' : 'no'}`);
    return `${claim.id}  ${claim.status.padEnd(9)} ${claim.agent} → ${claim.task}  [${
      verdicts.join(', ') || 'no verdict'
    }]`;
  });
  return `quorum ${QUORUM} distinct approvers\n` + lines.join('\n');
}

export function formatClaim(claim) {
  const lines = [
    `${claim.id}  ${claim.status}`,
    `task: ${claim.task}`,
    `agent: ${claim.agent}`,
    `base: ${claim.baseCommit}`,
    `files:`,
    ...claim.files.map((file) => `  - ${file.path}`),
    `checks: ${claim.checks.join(', ')}`,
    `gate: ${claim.gate.reason}`,
  ];
  if (claim.verdicts.length > 0) {
    lines.push('verdicts:');
    for (const verdict of claim.verdicts) {
      lines.push(
        `  - ${verdict.by} ${verdict.approved ? 'approved' : 'rejected'} ${summariseChecks(verdict.checks)}`,
      );
      for (const check of verdict.checks) {
        if (!check.ok && check.tail) lines.push(`      ${check.name}: ${check.tail.split('\n')[0]}`);
      }
    }
  }
  if (claim.summary) lines.push(`summary: ${claim.summary}`);
  return lines.join('\n');
}

export function ledgerPath() {
  return relative(ROOT, LEDGER_MD).split(sep).join('/');
}
