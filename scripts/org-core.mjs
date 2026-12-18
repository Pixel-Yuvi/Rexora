#!/usr/bin/env node
// Shared state for the Rexora CEO / worker organisation.
//
// One task is one file. One event is one line. The readable history is
// planning/ORCHESTRATION_LEDGER.md. Raw state stays in .org/, which Git ignores.
//
// The rules this file enforces, not just describes:
//   1. A task names its request, agent, skills, tools, RAG context, write scope,
//      dependencies, acceptance criteria, expected files and verification.
//   2. Two active tasks from different agents may not share a write scope.
//   3. A worker may not review its own work.
//   4. A task is done only after a different agent approves the handoff.
//   5. Every change of state appends one ledger row.

import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
  readdirSync,
  appendFileSync,
  renameSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { homedir } from 'node:os';
import { ROOT, ensureFresh, indexStats } from './rag-core.mjs';

function syncEngramMemory(event, task, detail = '') {
  if (process.env.REXORA_ENGRAM_SYNC === '0' || process.env.REXORA_ORG_DIR) return;
  const engramBin = join(homedir(), '.local', 'bin', process.platform === 'win32' ? 'engram.exe' : 'engram');
  if (!existsSync(engramBin)) return;
  const title = `Org ${event}: ${task.id} (${task.assignedAgent || task.status})`;
  const body = [
    `Request: ${task.request}`,
    `Status: ${task.status}`,
    task.writeScope?.length ? `Scope: ${task.writeScope.join(', ')}` : '',
    task.handoff?.filesChanged?.length ? `Files: ${task.handoff.filesChanged.join(', ')}` : '',
    task.handoff?.testResults ? `Tests: ${task.handoff.testResults}` : '',
    detail ? `Detail: ${detail}` : '',
  ]
    .filter(Boolean)
    .join(' | ');
  try {
    spawnSync(engramBin, ['save', title, body, '--type', 'learning', '--project', 'rexora'], {
      timeout: 3000,
      stdio: 'ignore',
      env: { ...process.env, ENGRAM_NO_UPDATE_CHECK: '1' },
    });
  } catch {
    // Fail-open: never block orchestration queue if Engram save fails
  }
}

// The queue and the ledger must outlive a temporary worktree. A linked worktree
// has its own root, so a path built from ROOT would point inside the worktree and
// vanish with it. Resolve the main working tree from the git common directory
// instead. This is the fix for the pilot ledger loss on 2026-12-13.
export function mainWorktreeRoot() {
  if (process.env.REXORA_ORG_ROOT) return resolve(process.env.REXORA_ORG_ROOT);
  const result = spawnSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  if (result.status === 0) {
    const common = String(result.stdout).trim().replace(/\\/g, '/');
    const match = common.match(/^(.*)\/\.git(?:\/.*)?$/);
    if (match && match[1]) return match[1];
  }
  return ROOT;
}

export const STATE_ROOT = mainWorktreeRoot();

export const ORG_DIR = process.env.REXORA_ORG_DIR
  ? resolve(process.env.REXORA_ORG_DIR)
  : join(STATE_ROOT, '.org');
export const TASKS_DIR = join(ORG_DIR, 'tasks');

export const LEDGER_FILE = process.env.REXORA_ORG_LEDGER
  ? resolve(process.env.REXORA_ORG_LEDGER)
  : join(STATE_ROOT, 'planning', 'ORCHESTRATION_LEDGER.md');

// The tracked task table. The event ledger says what happened; this file says
// what each task is, with its RAG context, files, verdict and verification.
export const TASKS_SUMMARY_FILE = process.env.REXORA_ORG_SUMMARY
  ? resolve(process.env.REXORA_ORG_SUMMARY)
  : join(STATE_ROOT, 'planning', 'ORCHESTRATION_TASKS.md');

const FACTORY_DIR = join(ROOT, '.factory', 'claims');

export const ROLES = [
  'ceo',
  'cto',
  'frontend',
  'backend',
  'database-security',
  'creative-media',
  'research-toolchain',
  'qa',
  'docs',
];

export const STATUSES = ['queued', 'assigned', 'in_progress', 'review', 'approved', 'rejected', 'blocked', 'done'];
const ACTIVE = new Set(['queued', 'assigned', 'in_progress', 'review', 'approved']);
const STATUS_ORDER = new Map(STATUSES.map((status, index) => [status, index]));

export class OrgError extends Error {
  constructor(message, code = 'ORG_ERROR') {
    super(message);
    this.name = 'OrgError';
    this.code = code;
  }
}

function readJson(file) {
  return JSON.parse(readFileSync(file, 'utf8'));
}

function writeJson(file, data) {
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(data, null, 2)}\n`);
  renameSync(tmp, file);
}

function stamp() {
  const now = new Date();
  return now.toISOString().replace('T', ' ').slice(0, 19);
}

function newId(prefix) {
  const now = new Date();
  const time = now.toISOString().replace(/[-:T]/g, '').slice(0, 14);
  const random = Math.random().toString(16).slice(2, 6);
  return `${prefix}-${time}-${random}`;
}

function ledgerPath() {
  return LEDGER_FILE;
}

function appendLedger({ id, event, agent, evidence, state }) {
  const header =
    '# Orchestration Ledger\n\n' +
    'One row is one event in the CEO / worker loop. `delegate` comes from the CEO,\n' +
    '`handoff` from the worker, `review` from an independent reviewer, `integrate`\n' +
    'from the CEO after the review passes. A conflict row means a write scope was\n' +
    'refused, not merged.\n\n' +
    '| Time (UTC) | Task | Event | Agent | Evidence | State |\n' +
    '| :-- | :-- | :-- | :-- | :-- | :-- |\n';
  mkdirSync(dirname(ledgerPath()), { recursive: true });
  if (!existsSync(ledgerPath())) writeFileSync(ledgerPath(), header);
  appendFileSync(
    ledgerPath(),
    `| ${stamp()} | ${id} | ${event} | ${agent} | ${String(evidence || '').replace(/\|/g, '/')} | ${state} |\n`,
  );
}

function appendEvent(event) {
  mkdirSync(ORG_DIR, { recursive: true });
  appendFileSync(join(ORG_DIR, 'events.jsonl'), `${JSON.stringify(event)}\n`);
}

function logEvent(event) {
  appendEvent(event);
  appendLedger({
    id: event.taskId || '-',
    event: event.event,
    agent: event.agent || '-',
    evidence: event.evidence || '',
    state: event.status || '-',
  });
}

function taskFile(id) {
  return join(TASKS_DIR, `${id}.json`);
}

export function listTasks() {
  if (!existsSync(TASKS_DIR)) return [];
  return readdirSync(TASKS_DIR)
    .filter((name) => name.endsWith('.json'))
    .map((name) => readJson(join(TASKS_DIR, name)))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function getTask(id) {
  const file = taskFile(String(id || ''));
  if (!existsSync(file)) throw new OrgError(`No task ${id}. Run: npm run org -- list`, 'NO_TASK');
  return readJson(file);
}

function saveTask(task) {
  writeJson(taskFile(task.id), task);
}

// --- write-scope conflict detection ---------------------------------------
function normaliseScope(scope) {
  return (scope || [])
    .map((entry) => String(entry).trim().replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, ''))
    .filter(Boolean);
}

function overlaps(a, b) {
  if (a === b) return true;
  if (a === '.' || b === '.') return true;
  return a.startsWith(`${b}/`) || b.startsWith(`${a}/`);
}

export function findScopeConflict({ id = null, agent, writeScope, tasks = listTasks() }) {
  const scope = normaliseScope(writeScope);
  if (scope.length === 0) return null;
  for (const task of tasks) {
    if (task.id === id) continue;
    if (!ACTIVE.has(task.status)) continue;
    if (String(task.assignedAgent || '').toLowerCase() === String(agent || '').toLowerCase()) continue;
    const other = normaliseScope(task.writeScope);
    for (const mine of scope) {
      for (const theirs of other) {
        if (overlaps(mine, theirs)) {
          return { taskId: task.id, agent: task.assignedAgent, status: task.status, mine, theirs };
        }
      }
    }
  }
  return null;
}

function requireAgent(agent, field = 'agent') {
  const who = String(agent || '').trim();
  if (!who) throw new OrgError(`Give ${field}. Example: --agent frontend`, 'NO_AGENT');
  return who;
}

// --- lifecycle -------------------------------------------------------------
export function delegate({
  request,
  assignedAgent,
  parentId = null,
  createdBy = 'ceo',
  requiredSkills = [],
  requiredTools = [],
  ragContext = [],
  writeScope = [],
  dependsOn = [],
  acceptanceCriteria = [],
  expectedFiles = [],
  verification = [],
  priority = 'normal',
  role = null,
} = {}) {
  const what = String(request || '').trim();
  if (!what) throw new OrgError('Give the request in one or two sentences.', 'NO_REQUEST');
  const agent = requireAgent(assignedAgent, 'assignedAgent');
  const creator = requireAgent(createdBy, 'createdBy');
  if (role && !ROLES.includes(role)) {
    throw new OrgError(`Unknown role "${role}". Use: ${ROLES.join(', ')}`, 'BAD_ROLE');
  }
  const known = new Map(listTasks().map((task) => [task.id, task]));
  for (const dependency of dependsOn) {
    if (!known.has(dependency)) throw new OrgError(`Unknown dependency ${dependency}`, 'NO_DEPENDENCY');
  }
  const conflict = findScopeConflict({ agent, writeScope, tasks: [...known.values()] });
  if (conflict) {
    const message =
      `Write scope clash: "${conflict.mine}" overlaps "${conflict.theirs}" held by ${conflict.agent} ` +
      `on ${conflict.taskId} (${conflict.status}). Wait for it, narrow your scope, or use a worktree.`;
    logEvent({ event: 'conflict', taskId: conflict.taskId, agent, evidence: message, status: conflict.status });
    throw new OrgError(message, 'SCOPE_CONFLICT');
  }

  const id = newId('t');
  const now = new Date().toISOString();
  const task = {
    id,
    parentId,
    request: what,
    role,
    assignedAgent: agent,
    createdBy: creator,
    requiredSkills: [].concat(requiredSkills).filter(Boolean),
    requiredTools: [].concat(requiredTools).filter(Boolean),
    ragContext: [].concat(ragContext).filter(Boolean),
    writeScope: normaliseScope(writeScope),
    dependsOn: [].concat(dependsOn).filter(Boolean),
    acceptanceCriteria: [].concat(acceptanceCriteria).filter(Boolean),
    expectedFiles: [].concat(expectedFiles).filter(Boolean),
    verification: [].concat(verification).filter(Boolean),
    priority,
    status: 'queued',
    createdAt: now,
    updatedAt: now,
    handoff: null,
    reviews: [],
    history: [{ at: now, event: 'delegate', agent: creator, status: 'queued' }],
  };
  saveTask(task);
  logEvent({
    event: 'delegate',
    taskId: id,
    agent: creator,
    evidence: `to ${agent}; scope ${task.writeScope.join(', ') || 'none'}`,
    status: 'queued',
  });
  return task;
}

export function assign(id, agent) {
  const task = getTask(id);
  const who = requireAgent(agent);
  if (!['queued', 'assigned'].includes(task.status)) {
    throw new OrgError(`Task ${task.id} is ${task.status}; only a queued task can be assigned.`, 'BAD_STATE');
  }
  const conflict = findScopeConflict({ id: task.id, agent: who, writeScope: task.writeScope });
  if (conflict) {
    throw new OrgError(
      `Write scope clash with ${conflict.taskId} (${conflict.agent}) on "${conflict.theirs}".`,
      'SCOPE_CONFLICT',
    );
  }
  task.assignedAgent = who;
  task.status = 'assigned';
  task.updatedAt = new Date().toISOString();
  task.history.push({ at: task.updatedAt, event: 'assign', agent: who, status: task.status });
  saveTask(task);
  logEvent({ event: 'assign', taskId: task.id, agent: who, evidence: 'assigned', status: task.status });
  return task;
}

export function start(id, agent) {
  const task = getTask(id);
  const who = requireAgent(agent);
  if (task.assignedAgent.toLowerCase() !== who.toLowerCase()) {
    throw new OrgError(`Task ${task.id} belongs to ${task.assignedAgent}, not ${who}.`, 'NOT_OWNER');
  }
  if (!['queued', 'assigned', 'in_progress', 'rejected'].includes(task.status)) {
    throw new OrgError(`Task ${task.id} is ${task.status}; it cannot start.`, 'BAD_STATE');
  }
  const blockers = task.dependsOn
    .map((dependency) => getTask(dependency))
    .filter((dependency) => dependency.status !== 'done');
  if (blockers.length > 0) {
    throw new OrgError(
      `Waiting on ${blockers.map((blocker) => `${blocker.id} (${blocker.status})`).join(', ')}.`,
      'BLOCKED_BY_DEPENDENCY',
    );
  }
  task.status = 'in_progress';
  task.updatedAt = new Date().toISOString();
  task.history.push({ at: task.updatedAt, event: 'start', agent: who, status: task.status });
  saveTask(task);
  logEvent({ event: 'start', taskId: task.id, agent: who, evidence: 'work started', status: task.status });
  return task;
}

// The worker report. Every field answers a question the CEO would ask.
export function handoff(id, report = {}) {
  const task = getTask(id);
  const who = requireAgent(report.agent || task.assignedAgent);
  if (!['assigned', 'in_progress', 'rejected'].includes(task.status)) {
    throw new OrgError(`Task ${task.id} is ${task.status}; a handoff needs active work.`, 'BAD_STATE');
  }
  const required = ['investigated', 'implemented'];
  for (const field of required) {
    if (!String(report[field] || '').trim()) {
      throw new OrgError(`Handoff needs "${field}". Say what you looked at and what you changed.`, 'THIN_HANDOFF');
    }
  }
  const filesChanged = [].concat(report.filesChanged || []).filter(Boolean);
  const outside = filesChanged.filter((file) => {
    if (task.writeScope.length === 0) return false;
    const path = String(file).replace(/\\/g, '/');
    return !task.writeScope.some((scope) => scope === '.' || path === scope || path.startsWith(`${scope}/`));
  });
  if (outside.length > 0) {
    throw new OrgError(
      `These files are outside the agreed write scope: ${outside.join(', ')}. ` +
        'Ask the CEO for a new task that covers them.',
      'OUT_OF_SCOPE',
    );
  }

  const blockers = [].concat(report.blockers || []).filter(Boolean);
  const requests = [].concat(report.requests || []).filter(Boolean);
  task.handoff = {
    at: new Date().toISOString(),
    agent: who,
    investigated: String(report.investigated),
    implemented: String(report.implemented),
    filesChanged,
    knowledgeSources: [].concat(report.knowledgeSources || []).filter(Boolean),
    skillsUsed: [].concat(report.skillsUsed || []).filter(Boolean),
    mcpCalls: [].concat(report.mcpCalls || []).filter(Boolean),
    testsRun: [].concat(report.testsRun || []).filter(Boolean),
    testResults: String(report.testResults || ''),
    remainingIssues: [].concat(report.remainingIssues || []).filter(Boolean),
    blockers,
    recommendations: [].concat(report.recommendations || []).filter(Boolean),
    requests,
  };
  task.status = blockers.length > 0 ? 'blocked' : 'review';
  task.updatedAt = task.handoff.at;
  task.history.push({ at: task.updatedAt, event: 'handoff', agent: who, status: task.status });
  saveTask(task);
  logEvent({
    event: 'handoff',
    taskId: task.id,
    agent: who,
    evidence: `${filesChanged.length} file(s); tests: ${task.handoff.testResults || 'none reported'}`,
    status: task.status,
  });
  syncEngramMemory('handoff', task, task.handoff.implemented);
  return task;
}

// A worker asks another specialist for help. This creates a child task, so the
// request is tracked instead of living in a chat message.
export function requestHelp({
  taskId,
  from,
  to,
  request,
  writeScope = [],
  requiredSkills = [],
  acceptanceCriteria = [],
  expectedFiles = [],
  verification = [],
} = {}) {
  const parent = getTask(taskId);
  const requester = requireAgent(from, 'from');
  if (parent.assignedAgent.toLowerCase() !== requester.toLowerCase()) {
    throw new OrgError(`${requester} does not own ${parent.id}; it belongs to ${parent.assignedAgent}.`, 'NOT_OWNER');
  }
  const child = delegate({
    request,
    assignedAgent: to,
    parentId: parent.id,
    createdBy: requester,
    writeScope,
    requiredSkills,
    acceptanceCriteria,
    expectedFiles,
    verification,
    priority: parent.priority,
  });
  parent.history.push({
    at: new Date().toISOString(),
    event: 'request-help',
    agent: requester,
    status: parent.status,
    detail: `${child.id} -> ${child.assignedAgent}`,
  });
  saveTask(parent);
  logEvent({
    event: 'request-help',
    taskId: parent.id,
    agent: requester,
    evidence: `${child.id} to ${child.assignedAgent}: ${request}`,
    status: parent.status,
  });
  return child;
}

export function review(id, { by, verdict, notes = '', evidence = '' } = {}) {
  const task = getTask(id);
  const reviewer = requireAgent(by, 'by');
  if (!task.handoff) throw new OrgError(`Task ${task.id} has no handoff to review.`, 'NO_HANDOFF');
  if (task.handoff.agent.toLowerCase() === reviewer.toLowerCase()) {
    throw new OrgError(
      `A worker cannot review its own work. ${reviewer} wrote ${task.id}; ask a different agent.`,
      'SELF_REVIEW',
    );
  }
  if (!['review', 'blocked'].includes(task.status)) {
    throw new OrgError(`Task ${task.id} is ${task.status}; review needs a finished handoff.`, 'BAD_STATE');
  }
  const approved = String(verdict || '').toLowerCase();
  if (!['approved', 'rejected'].includes(approved)) {
    throw new OrgError('Give the verdict: approved or rejected.', 'BAD_VERDICT');
  }
  if (approved === 'rejected' && !String(notes).trim()) {
    throw new OrgError('A rejection needs notes: say what failed and what would pass.', 'THIN_REVIEW');
  }
  const record = {
    at: new Date().toISOString(),
    by: reviewer,
    verdict: approved,
    notes: String(notes),
    evidence: String(evidence),
  };
  task.reviews.push(record);
  task.status = approved === 'approved' ? 'approved' : 'rejected';
  task.updatedAt = record.at;
  task.history.push({ at: record.at, event: 'review', agent: reviewer, status: task.status });
  saveTask(task);
  logEvent({
    event: 'review',
    taskId: task.id,
    agent: reviewer,
    evidence: `${approved}${notes ? `: ${notes}` : ''}${evidence ? ` | ${evidence}` : ''}`,
    status: task.status,
  });
  syncEngramMemory('review', task, `${approved}${notes ? `: ${notes}` : ''}`);
  return task;
}

export function integrate(id, { by = 'ceo', note = '' } = {}) {
  const task = getTask(id);
  const who = requireAgent(by, 'by');
  if (task.status !== 'approved') {
    throw new OrgError(
      `Task ${task.id} is ${task.status}. Only an approved handoff can be integrated.`,
      'NOT_APPROVED',
    );
  }
  task.status = 'done';
  task.updatedAt = new Date().toISOString();
  task.history.push({ at: task.updatedAt, event: 'integrate', agent: who, status: 'done' });
  saveTask(task);
  logEvent({ event: 'integrate', taskId: task.id, agent: who, evidence: note || 'merged', status: 'done' });
  syncEngramMemory('integrate', task, note || 'integrated');
  return task;
}

// --- dashboard -------------------------------------------------------------
function gitLine(args) {
  const result = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8' });
  return result.status === 0 ? String(result.stdout) : '';
}

function milestone() {
  try {
    const text = readFileSync(join(ROOT, '.planning', 'STATE.md'), 'utf8');
    const phase = text.match(/\*\*Current Phase:\*\*\s*(.+)/);
    if (phase) return phase[1].replace(/\s+$/, '').slice(0, 160);
  } catch {
    // fall through
  }
  return 'unknown (.planning/STATE.md not readable)';
}

function factoryOpen() {
  try {
    return readdirSync(FACTORY_DIR)
      .filter((name) => name.endsWith('.json'))
      .map((name) => readJson(join(FACTORY_DIR, name)))
      .filter((claim) => !['approved', 'rejected'].includes(claim.status)).length;
  } catch {
    return 0;
  }
}

export function dashboard() {
  const tasks = listTasks();
  const counts = Object.fromEntries(STATUSES.map((status) => [status, 0]));
  for (const task of tasks) counts[task.status] = (counts[task.status] || 0) + 1;
  const active = tasks.filter((task) => ACTIVE.has(task.status));
  const pending = tasks.filter((task) => task.status === 'review');
  const blocked = tasks.filter((task) => task.status === 'blocked');
  const recent = gitLine(['log', '--oneline', '-5']).trim().split('\n').filter(Boolean);
  let rag = { files: 0, chunks: 0, commit: 'unknown', builtAt: 'unknown' };
  try {
    const fresh = ensureFresh({ maxAgeMs: 0 });
    const stats = indexStats();
    rag = { files: fresh.files, chunks: fresh.chunks, commit: stats.commit, builtAt: stats.builtAt };
  } catch (error) {
    rag = { files: 0, chunks: 0, commit: `error: ${error.message}`, builtAt: 'unknown' };
  }

  const lines = [
    `REXORA ORCHESTRATION DASHBOARD  ${stamp()} UTC`,
    '',
    `milestone : ${milestone()}`,
    `tasks     : ${counts.queued} queued, ${counts.assigned} assigned, ${counts.in_progress} in progress, ` +
      `${counts.review} in review, ${counts.approved} approved, ${counts.done} done, ` +
      `${counts.rejected} rejected, ${counts.blocked} blocked`,
    `factory   : ${factoryOpen()} open claim(s)`,
    `rag       : ${rag.files} files, ${rag.chunks} chunks, commit ${rag.commit}, built ${rag.builtAt}`,
    '',
    'Active tasks',
    ...(active.length === 0
      ? ['  (none)']
      : active.map(
          (task) =>
            `  ${task.id}  ${task.status.padEnd(11)} ${task.assignedAgent.padEnd(16)} ` +
            `${task.request.slice(0, 70)}${task.writeScope.length ? `  [${task.writeScope.join(', ')}]` : ''}`,
        )),
    '',
    'Pending reviews',
    ...(pending.length === 0 ? ['  (none)'] : pending.map((task) => `  ${task.id}  by ${task.handoff?.agent || '?'}`)),
    '',
    'Blockers',
    ...(blocked.length === 0
      ? ['  (none)']
      : blocked.map((task) => `  ${task.id}  ${task.handoff?.blockers?.join('; ') || 'blocked'}`)),
    '',
    'Recent commits',
    ...(recent.length === 0 ? ['  (none)'] : recent.map((line) => `  ${line}`)),
  ];
  return lines.join('\n');
}

export function formatTask(task) {
  const lines = [
    `${task.id}  ${task.status}`,
    `request: ${task.request}`,
    `agent: ${task.assignedAgent}${task.role ? ` (${task.role})` : ''}  created by ${task.createdBy}`,
    `scope: ${task.writeScope.join(', ') || 'none'}`,
    `skills: ${task.requiredSkills.join(', ') || 'none'}  tools: ${task.requiredTools.join(', ') || 'none'}`,
    `rag: ${task.ragContext.join(', ') || 'none recorded'}`,
    `depends: ${task.dependsOn.join(', ') || 'none'}`,
    `accept: ${task.acceptanceCriteria.join(' | ') || 'none'}`,
    `verify: ${task.verification.join(' | ') || 'none'}`,
  ];
  if (task.handoff) {
    lines.push(
      `handoff by ${task.handoff.agent} at ${task.handoff.at}`,
      `  files: ${task.handoff.filesChanged.join(', ') || 'none'}`,
      `  tests: ${task.handoff.testResults || 'none reported'}`,
      `  sources: ${task.handoff.knowledgeSources.join(', ') || 'none'}`,
    );
    if (task.handoff.blockers.length) lines.push(`  blockers: ${task.handoff.blockers.join('; ')}`);
    if (task.handoff.remainingIssues.length) {
      lines.push(`  open: ${task.handoff.remainingIssues.join('; ')}`);
    }
  }
  for (const review of task.reviews) {
    lines.push(`review ${review.verdict} by ${review.by}: ${review.notes} ${review.evidence}`.trim());
  }
  return lines.join('\n');
}

export function listLine(task) {
  return `${task.id}  ${task.status.padEnd(11)} ${task.assignedAgent.padEnd(16)} ${task.request.slice(0, 70)}`;
}

export function loadStatusOrder() {
  return STATUS_ORDER;
}

// One row per task: id, parent, agent, RAG context, files touched, status, review
// verdict, verification result and integration result. Written on demand so a
// tracked file does not change on every queue event.
export function exportTasks(file = TASKS_SUMMARY_FILE) {
  const tasks = listTasks();
  const header =
    '# Orchestration tasks\n\n' +
    'Generated by `npm run org -- export`. One row is one task. The event history is in\n' +
    '`planning/ORCHESTRATION_LEDGER.md`; raw state is in `.org/tasks/`. This file is tracked,\n' +
    'so a task record survives deletion of the worktree that created it.\n\n' +
    '| Task | Parent | Agent | RAG context | Files | Status | Review | Verification | Integration |\n' +
    '| :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- |\n';
  const cell = (value) => String(value === undefined || value === null ? '' : value).replace(/\|/g, '/').replace(/\n/g, ' ');
  const rows = tasks.map((task) => {
    const lastReview = task.reviews.length > 0 ? task.reviews[task.reviews.length - 1] : null;
    const integrated = task.history.filter((entry) => entry.event === 'integrate').length > 0;
    return `| ${cell(task.id)} | ${cell(task.parentId || '-')} | ${cell(task.assignedAgent)} | ${cell(
      task.ragContext.join('; ') || 'none recorded',
    )} | ${cell(task.handoff?.filesChanged?.join('; ') || task.expectedFiles.join('; ') || '-')} | ${cell(
      task.status,
    )} | ${cell(lastReview ? `${lastReview.verdict} by ${lastReview.by}` : 'none')} | ${cell(
      task.handoff?.testResults || (task.verification.join('; ') || '-'),
    )} | ${cell(integrated ? `merged by ${task.createdBy}` : 'not integrated')} |`;
  });
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${header}${rows.join('\n')}\n`);
  return { file, tasks: tasks.length };
}
