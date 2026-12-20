#!/usr/bin/env node
// End-to-end check of the Rexora AI operating system. It tests the behaviour,
// not a report: write-scope conflicts, handoff rules, review independence, the
// paid-model gate and the agent OS state.
//
//   npm run ai-os:verify
//
// Exit code 1 on any FAIL. The organisation store and its ledger go to a temp
// folder, so a check never touches the real queue.

import { mkdtempSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

process.env.REXORA_ORG_DIR = mkdtempSync(join(tmpdir(), 'rexora-org-'));
process.env.REXORA_ORG_LEDGER = join(process.env.REXORA_ORG_DIR, 'ORCHESTRATION_LEDGER.md');

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const org = await import('./org-core.mjs');
const routing = await import('./model-routing.mjs');

let pass = 0;
let fail = 0;
const failures = [];

function check(name, fn) {
  try {
    const detail = fn();
    pass += 1;
    console.log(`PASS ${name}${detail ? ` — ${detail}` : ''}`);
  } catch (error) {
    fail += 1;
    failures.push(`${name}: ${error.message}`);
    console.log(`FAIL ${name} — ${error.message}`);
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function expectThrow(fn, code, label) {
  try {
    fn();
  } catch (error) {
    assert(
      !code || error.code === code,
      `${label} threw ${error.code || error.name} ("${error.message}"), wanted ${code}`,
    );
    return error.message;
  }
  throw new Error(`${label} did not throw`);
}

// --- 1. organisation rules -------------------------------------------------
const backend = org.delegate({
  request: 'Add request validation to the posts route',
  assignedAgent: 'backend',
  role: 'backend',
  writeScope: ['server/src/routes'],
  requiredSkills: ['api-and-interface-design'],
  requiredTools: ['read_file'],
  acceptanceCriteria: ['bad body returns 400'],
  verification: ['npm --prefix server test'],
});

check('a task carries the full delegation record', () => {
  for (const key of [
    'id',
    'parentId',
    'request',
    'assignedAgent',
    'requiredSkills',
    'requiredTools',
    'writeScope',
    'dependsOn',
    'acceptanceCriteria',
    'expectedFiles',
    'verification',
    'status',
  ]) {
    assert(key in backend, `task is missing ${key}`);
  }
  assert(!('ragContext' in backend), 'task still has a ragContext field');
  return `${backend.id} ${backend.status}`;
});

check('a second agent cannot take an overlapping write scope', () => {
  const message = expectThrow(
    () =>
      org.delegate({
        request: 'Rewrite the posts route',
        assignedAgent: 'frontend',
        writeScope: ['server/src/routes/postRoutes.ts'],
      }),
    'SCOPE_CONFLICT',
    'overlapping delegate',
  );
  return message.slice(0, 90);
});

check('the same agent may take an overlapping scope', () => {
  const task = org.delegate({
    request: 'Second task from the same worker',
    assignedAgent: 'backend',
    writeScope: ['server/src/routes'],
  });
  assert(task.status === 'queued', `task is ${task.status}`);
  return `${task.id} allowed`;
});

let task = backend;
check('a worker can ask another specialist for help', () => {
  org.assign(task.id, 'backend');
  org.start(task.id, 'backend');
  const child = org.requestHelp({
    taskId: task.id,
    from: 'backend',
    to: 'database-security',
    request: 'Confirm the RLS policy allows this write path',
    writeScope: ['supabase/migrations'],
  });
  assert(child.parentId === task.id, 'child has no parent');
  assert(child.assignedAgent === 'database-security', 'child went to the wrong agent');
  return `${child.id} for ${child.assignedAgent}`;
});

check('a handoff outside the write scope is refused', () => {
  const message = expectThrow(
    () =>
      org.handoff(task.id, {
        agent: 'backend',
        investigated: 'read the route',
        implemented: 'changed the route',
        filesChanged: ['src/app/page.tsx'],
      }),
    'OUT_OF_SCOPE',
    'out-of-scope handoff',
  );
  return message.slice(0, 90);
});

check('a handoff with no investigation is refused', () => {
  expectThrow(
    () => org.handoff(task.id, { agent: 'backend', investigated: '', implemented: 'x' }),
    'THIN_HANDOFF',
    'empty handoff',
  );
  return 'refused';
});

check('a worker cannot review its own handoff', () => {
  task = org.handoff(task.id, {
    agent: 'backend',
    investigated: 'read server/src/routes/postRoutes.ts',
    implemented: 'added a zod schema and a 400 branch',
    filesChanged: ['server/src/routes/postRoutes.ts'],
    knowledgeSources: ['server/src/routes/postRoutes.ts:1-60'],
    skillsUsed: ['api-and-interface-design'],
    mcpCalls: ['read_file'],
    testsRun: ['npm --prefix server test'],
    testResults: '17 suites, 114 tests pass',
  });
  assert(task.status === 'review', `status is ${task.status}`);
  expectThrow(() => org.review(task.id, { by: 'backend', verdict: 'approved' }), 'SELF_REVIEW', 'self review');
  return 'refused';
});

check('a rejection needs notes and sends the task back', () => {
  expectThrow(
    () => org.review(task.id, { by: 'qa', verdict: 'rejected', notes: '' }),
    'THIN_REVIEW',
    'empty rejection',
  );
  const rejected = org.review(task.id, {
    by: 'qa',
    verdict: 'rejected',
    notes: 'The 400 test is missing. Add it, then hand off again.',
  });
  assert(rejected.status === 'rejected', `status is ${rejected.status}`);
  return rejected.status;
});

check('an approved review lets the CEO integrate', () => {
  expectThrow(() => org.integrate(task.id), 'NOT_APPROVED', 'integrate before approval');
  org.start(task.id, 'backend');
  task = org.handoff(task.id, {
    agent: 'backend',
    investigated: 're-opened the route and the test file',
    implemented: 'added the missing 400 test',
    filesChanged: ['server/src/routes/postRoutes.ts'],
    testsRun: ['npm --prefix server test'],
    testResults: '17 suites, 115 tests pass',
  });
  task = org.review(task.id, {
    by: 'qa',
    verdict: 'approved',
    notes: 'Re-ran the suite; the new test covers the missing branch.',
    evidence: 'server/src/__tests__/posts.test.ts',
  });
  assert(task.status === 'approved', `status is ${task.status}`);
  task = org.integrate(task.id, { by: 'ceo' });
  assert(task.status === 'done', `status is ${task.status}`);
  return `${task.id} done after review by qa`;
});

check('the task table exports to a tracked file', () => {
  const target = join(process.env.REXORA_ORG_DIR, 'ORCHESTRATION_TASKS.md');
  const result = org.exportTasks(target);
  assert(result.tasks >= 1, 'no task rows written');
  const text = readFileSync(target, 'utf8');
  for (const column of ['Task', 'Parent', 'Agent', 'Files', 'Status', 'Review', 'Verification', 'Integration']) {
    assert(text.includes(column), `task table is missing the ${column} column`);
  }
  assert(!text.includes('RAG context'), 'task table still has a RAG context column');
  assert(text.includes(org.listTasks()[0].id), 'the task id is not in the table');
  return `${result.tasks} row(s)`;
});

check('the queue and ledger resolve to the main worktree', () => {
  const root = org.mainWorktreeRoot().replace(/\\/g, '/');
  assert(root === ROOT.replace(/\\/g, '/'), `main worktree is ${root}, repo root is ${ROOT}`);
  const fromEnv = process.env.REXORA_ORG_LEDGER;
  const ledger = org.LEDGER_FILE.replace(/\\/g, '/');
  const expected = fromEnv ? fromEnv.replace(/\\/g, '/') : `${root}/planning/ORCHESTRATION_LEDGER.md`;
  assert(ledger === expected, `ledger is ${ledger}, expected ${expected}`);
  return root;
});

check('the dashboard reports the queue and git history', () => {
  const text = org.dashboard();
  for (const needle of ['REXORA ORCHESTRATION DASHBOARD', 'milestone', 'Pending reviews', 'Recent commits']) {
    assert(text.includes(needle), `dashboard is missing "${needle}"`);
  }
  assert(existsSync(process.env.REXORA_ORG_LEDGER), 'the ledger was not written');
  const ledger = readFileSync(process.env.REXORA_ORG_LEDGER, 'utf8');
  assert(ledger.includes('| delegate |'), 'no delegate row');
  assert(ledger.includes('| review |'), 'no review row');
  return `${ledger.split('\n').length} ledger lines`;
});

// --- 2. model routing and cost control ------------------------------------
check('a free provider is the default for implementation', () => {
  const plan = routing.route('implementation');
  assert(plan.billing === 'free', `billing is ${plan.billing}`);
  assert(plan.paidOptIn === false, 'a free task is marked paid');
  return `${plan.provider}/${plan.model}`;
});

check('a paid provider is refused without an opt-in', () => {
  const message = expectThrow(
    () => routing.route('paid_deep_implementation'),
    'PAID_PROVIDER_BLOCKED',
    'paid route',
  );
  return message.slice(0, 80);
});

check('a paid provider runs with an explicit opt-in', () => {
  const plan = routing.route('paid_deep_implementation', { allowPaid: true });
  assert(plan.billing === 'paid' && plan.paidOptIn === true, 'opt-in plan is wrong');
  return `${plan.provider}/${plan.model}`;
});

check('an unverified capability is refused', () => {
  const table = routing.loadRouting();
  const probe = {
    providers: {
      ofm: {
        ...table.providers.ofm,
        models: [{ id: 'kilo-auto/free', capabilities: { text: 'verified', tool_calling: 'unverified' } }],
      },
    },
    tasks: { tool_task: { provider: 'ofm', model: 'kilo-auto/free', needs: ['tool_calling'] } },
  };
  expectThrow(() => routing.route('tool_task', { routing: probe }), null, 'unverified capability');
  return 'refused until a probe record exists';
});

// --- summary ---------------------------------------------------------------
rmSync(process.env.REXORA_ORG_DIR, { recursive: true, force: true });
console.log(`\n[ai-os:verify] ${pass} pass, ${fail} fail`);
if (fail > 0) {
  console.log(failures.map((line) => `  - ${line}`).join('\n'));
  process.exit(1);
}
