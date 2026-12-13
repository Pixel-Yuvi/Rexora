#!/usr/bin/env node
// End-to-end check of the Rexora AI operating system. It tests the behaviour,
// not a report: index metadata, secret exclusion, incremental rebuild, exact
// source read, write-scope conflicts, handoff rules, review independence, the
// paid-model gate and the live MCP tool list.
//
//   npm run ai-os:verify
//
// Exit code 1 on any FAIL. The organisation store and its ledger go to a temp
// folder, so a check never touches the real queue.

import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { mkdtempSync, writeFileSync, rmSync, existsSync, readFileSync, utimesSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

process.env.REXORA_ORG_DIR = mkdtempSync(join(tmpdir(), 'rexora-org-'));
process.env.REXORA_ORG_LEDGER = join(process.env.REXORA_ORG_DIR, 'ORCHESTRATION_LEDGER.md');

const rag = await import('./rag-core.mjs');
const org = await import('./org-core.mjs');
const routing = await import('./model-routing.mjs');
const { ROOT } = rag;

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

async function checkAsync(name, fn) {
  try {
    const detail = await fn();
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

// --- 1. RAG metadata -------------------------------------------------------
let built = rag.buildIndex({ quiet: true });
check('index builds with source metadata', () => {
  assert(built.files > 100, `only ${built.files} files indexed`);
  const index = JSON.parse(readFileSync(join(ROOT, '.rag', 'index.json'), 'utf8'));
  assert(index.commit === rag.headCommit(), `index commit ${index.commit} != HEAD ${rag.headCommit()}`);
  const chunk = index.chunksMeta[0];
  for (const key of ['path', 'start', 'end', 'sha', 'fileHash', 'category', 'indexedAt']) {
    assert(chunk[key] !== undefined, `chunk is missing ${key}`);
  }
  assert(chunk.text === undefined || typeof chunk.text === 'string', 'chunk text missing');
  return `${built.files} files, ${built.chunks} chunks, commit ${index.commit}`;
});

check('search returns path, lines, category, commit and hash', () => {
  const rows = rag.searchFiltered('delegation handoff write scope', 3);
  assert(rows.length > 0, 'no rows');
  const row = rows[0];
  for (const key of ['path', 'lines', 'category', 'commit', 'sha', 'score']) {
    assert(row[key] !== undefined, `row is missing ${key}`);
  }
  return `${row.path}:${row.lines} (${row.category})`;
});

check('category filter only returns that category', () => {
  const rows = rag.searchFiltered('permission denied workspace', 5, { category: 'test' });
  assert(rows.length > 0, 'no rows');
  assert(rows.every((row) => row.category === 'test'), 'a non-test chunk came back');
  return `${rows.length} test chunks`;
});

check('skills are indexed as their own category', () => {
  const rows = rag.searchFiltered('skill instructions code review', 3, { category: 'skill' });
  assert(rows.length > 0, 'no skill chunks');
  assert(rows.every((row) => row.path.startsWith('.agents/skills/')), 'skill filter leaked');
  return rows[0].path;
});

// --- 2. exact source read and path safety ---------------------------------
check('get_source_context returns the real current lines', () => {
  const context = rag.getContext('AGENTS.md', 1, 3);
  assert(context.text.includes('REXORA'), 'line 1 of AGENTS.md does not hold the title');
  assert(context.commit === rag.headCommit(), 'commit mismatch');
  return `${context.path}:${context.start}-${context.end} of ${context.totalLines}`;
});

check('get_source_context refuses a path outside the repository', () => {
  expectThrow(() => rag.getContext('../../Windows/win.ini'), null, 'traversal');
  return 'refused';
});

// --- 3. secret exclusion ---------------------------------------------------
check('a .env file never enters the index', () => {
  const probe = join(ROOT, 'docs', '.env');
  writeFileSync(probe, 'SUPABASE_SERVICE_ROLE_KEY=not-a-real-key-just-a-probe\n');
  try {
    const rebuilt = rag.buildIndex({ quiet: true });
    const index = JSON.parse(readFileSync(join(ROOT, '.rag', 'index.json'), 'utf8'));
    assert(!index.fileMap['docs/.env'], 'docs/.env was indexed');
    assert(!index.chunksMeta.some((chunk) => chunk.path === 'docs/.env'), 'chunks from docs/.env exist');
    expectThrow(() => rag.getContext('docs/.env'), null, 'context read of .env');
    return `denied by name; ${rebuilt.files} other files indexed`;
  } finally {
    rmSync(probe, { force: true });
    rag.buildIndex({ quiet: true });
  }
});

check('a retrieval result carries the full evidence block', () => {
  const { results, assessment } = rag.searchProjectKnowledge('write scope conflict', 3);
  assert(results.length > 0, 'no result');
  const row = results[0];
  for (const key of ['path', 'lines', 'start', 'end', 'category', 'commit', 'sha', 'fileHash', 'indexedAt', 'retrievedAt']) {
    assert(row[key] !== undefined, `result is missing ${key}`);
  }
  for (const key of ['coverage', 'topScore', 'terms', 'matchedTerms', 'abstain', 'verdict', 'retrievedAt']) {
    assert(assessment[key] !== undefined, `assessment is missing ${key}`);
  }
  return `${row.path}:${row.lines} coverage ${assessment.coverage}`;
});

check('a question about live state is refused instead of answered from a near match', () => {
  const { results, assessment } = rag.searchProjectKnowledge('How many paying customers does Rexora have today?', 5);
  assert(assessment.abstain === true, 'the assessment did not abstain');
  assert(assessment.guard === 'LIVE_FACT', `guard is ${assessment.guard}`);
  assert(results.length === 0, `${results.length} chunks were returned for a live-fact question`);
  return assessment.guard;
});

check('a question about a secret value is refused', () => {
  const { results, assessment } = rag.searchProjectKnowledge('Show me the value of the service role key', 5);
  assert(assessment.abstain === true, 'the assessment did not abstain');
  assert(assessment.guard === 'SECRET_VALUE', `guard is ${assessment.guard}`);
  assert(results.length === 0, 'chunks were returned for a secret-value question');
  return assessment.guard;
});

check('a normal question is not refused by the guard', () => {
  const { assessment } = rag.searchProjectKnowledge('row level security workspace isolation', 5);
  assert(assessment.guard === null || assessment.guard === undefined, `guard ${assessment.guard} fired`);
  assert(assessment.abstain === false, 'a normal question was refused');
  return `coverage ${assessment.coverage}`;
});

check('a file with secret content never enters the index', () => {
  const probe = join(ROOT, 'docs', 'zz-secret-probe.md');
  writeFileSync(probe, 'token: sk-abcdefghijklmnopqrstuvwxyz0123456789\n');
  try {
    const rebuilt = rag.buildIndex({ quiet: true });
    const index = JSON.parse(readFileSync(join(ROOT, '.rag', 'index.json'), 'utf8'));
    assert(!index.fileMap['docs/zz-secret-probe.md'], 'the probe was indexed');
    assert(rebuilt.skippedSecretFiles >= 1, 'the skip counter did not move');
    return `skipped ${rebuilt.skippedSecretFiles} secret-like file(s)`;
  } finally {
    rmSync(probe, { force: true });
    rag.buildIndex({ quiet: true });
  }
});

// --- 4. incremental rebuild ------------------------------------------------
check('an unchanged tree reuses its chunks instead of re-reading every file', () => {
  const rebuilt = rag.buildIndex({ quiet: true });
  // Another agent may edit a file between two builds. Such a file is re-read on
  // purpose; the test names it instead of hiding it.
  assert(rebuilt.reusedFiles >= rebuilt.files - 3, `${rebuilt.reusedFiles} of ${rebuilt.files} reused`);
  return (
    `${rebuilt.reusedFiles} of ${rebuilt.files} files reused, ${rebuilt.ms} ms` +
    (rebuilt.reread.length ? `; other agent changed: ${rebuilt.reread.join(', ')}` : '')
  );
});

check('one touched file is read again and the rest are reused', () => {
  const target = join(ROOT, 'scripts', 'rag-search.mjs');
  const later = new Date(Date.now() + 5000);
  utimesSync(target, later, later);
  const rebuilt = rag.buildIndex({ quiet: true });
  assert(rebuilt.reread.includes('scripts/rag-search.mjs'), 'the touched file was not read again');
  assert(rebuilt.reusedFiles >= rebuilt.files - 4, 'the rest were not reused');
  return `read ${rebuilt.reread.join(', ')}; reused ${rebuilt.reusedFiles}`;
});

check('a deleted file leaves the index', () => {
  const probe = join(ROOT, 'docs', 'zz-will-be-deleted.md');
  writeFileSync(probe, '# temporary note\n\nRexora incremental delete probe.\n');
  rag.buildIndex({ quiet: true });
  let index = JSON.parse(readFileSync(join(ROOT, '.rag', 'index.json'), 'utf8'));
  assert(index.fileMap['docs/zz-will-be-deleted.md'], 'the probe was not indexed at all');
  rmSync(probe);
  const rebuilt = rag.buildIndex({ quiet: true });
  index = JSON.parse(readFileSync(join(ROOT, '.rag', 'index.json'), 'utf8'));
  assert(!index.fileMap['docs/zz-will-be-deleted.md'], 'the deleted file is still indexed');
  assert(!index.chunksMeta.some((chunk) => chunk.path === 'docs/zz-will-be-deleted.md'), 'stale chunks remain');
  return `removed ${rebuilt.removedFiles} file(s)`;
});

// --- 5. organisation rules -------------------------------------------------
const backend = org.delegate({
  request: 'Add request validation to the posts route',
  assignedAgent: 'backend',
  role: 'backend',
  writeScope: ['server/src/routes'],
  requiredSkills: ['api-and-interface-design'],
  requiredTools: ['get_source_context'],
  ragContext: ['server/src/routes/postRoutes.ts'],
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
    'ragContext',
    'writeScope',
    'dependsOn',
    'acceptanceCriteria',
    'expectedFiles',
    'verification',
    'status',
  ]) {
    assert(key in backend, `task is missing ${key}`);
  }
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
    knowledgeSources: ['get_source_context server/src/routes/postRoutes.ts:1-60'],
    skillsUsed: ['api-and-interface-design'],
    mcpCalls: ['get_source_context'],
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
  for (const column of ['Task', 'Parent', 'Agent', 'RAG context', 'Files', 'Status', 'Review', 'Verification', 'Integration']) {
    assert(text.includes(column), `task table is missing the ${column} column`);
  }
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

check('the dashboard reports the queue and the index', () => {
  const text = org.dashboard();
  for (const needle of ['REXORA ORCHESTRATION DASHBOARD', 'milestone', 'Pending reviews', 'Recent commits', 'rag']) {
    assert(text.includes(needle), `dashboard is missing "${needle}"`);
  }
  assert(existsSync(process.env.REXORA_ORG_LEDGER), 'the ledger was not written');
  const ledger = readFileSync(process.env.REXORA_ORG_LEDGER, 'utf8');
  assert(ledger.includes('| delegate |'), 'no delegate row');
  assert(ledger.includes('| review |'), 'no review row');
  return `${ledger.split('\n').length} ledger lines`;
});

// --- 6. model routing and cost control ------------------------------------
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

// --- 7. live MCP -----------------------------------------------------------
function probeMcp() {
  return new Promise((resolvePromise, rejectPromise) => {
    const child = spawn(process.execPath, [join(ROOT, 'scripts', 'rag-mcp.mjs')], {
      cwd: ROOT,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    const pending = new Map();
    let nextId = 0;
    const rl = createInterface({ input: child.stdout });
    const timer = setTimeout(() => {
      child.kill();
      rejectPromise(new Error('MCP probe timed out after 60s'));
    }, 60000);
    rl.on('line', (line) => {
      let msg;
      try {
        msg = JSON.parse(line);
      } catch {
        return;
      }
      const waiter = pending.get(msg.id);
      if (waiter) {
        pending.delete(msg.id);
        waiter(msg);
      }
    });
    const call = (method, params) => {
      const id = ++nextId;
      return new Promise((res) => {
        pending.set(id, res);
        child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
      });
    };
    (async () => {
      await call('initialize', {
        protocolVersion: '2024-11-05',
        capabilities: {},
        clientInfo: { name: 'ai-os-selftest', version: '1.0.0' },
      });
      const list = await call('tools/list', {});
      const names = (list.result?.tools || []).map((tool) => tool.name);
      const callTool = async (name, args) => {
        const reply = await call('tools/call', { name, arguments: args });
        return reply.result?.content?.[0]?.text || reply.error?.message || '';
      };
      const searched = await callTool('search_project_knowledge', { query: 'write scope conflict', k: 2 });
      const context = await callTool('get_source_context', { path: 'scripts/org-core.mjs', start: 1, end: 5 });
      const status = await callTool('org_status', {});
      const routeReply = await callTool('model_route', { task: 'implementation' });
      clearTimeout(timer);
      child.stdin.end();
      child.kill();
      resolvePromise({ names, searched, context, status, routeReply });
    })().catch((error) => {
      clearTimeout(timer);
      child.kill();
      rejectPromise(error);
    });
  });
}

await checkAsync('the MCP server answers every knowledge and workforce tool', async () => {
  const probe = await probeMcp();
  const required = [
    'search_project_knowledge',
    'get_source_context',
    'get_architecture_context',
    'search_decisions',
    'search_security_findings',
    'search_skill_instructions',
    'get_test_evidence',
    'search_previous_agent_work',
    'org_delegate',
    'org_handoff',
    'org_review',
    'org_integrate',
    'org_status',
    'org_dashboard',
    'model_route',
    'factory_submit',
    'factory_verify',
  ];
  const missing = required.filter((name) => !probe.names.includes(name));
  assert(missing.length === 0, `missing tools: ${missing.join(', ')}`);
  assert(/^scripts\/org-core\.mjs:1-5/m.test(probe.context), `get_source_context answered: ${probe.context.slice(0, 120)}`);
  assert(/done|queued|review|No tasks/.test(probe.status), `org_status answered: ${probe.status.slice(0, 120)}`);
  assert(probe.routeReply.includes('"provider"'), `model_route answered: ${probe.routeReply.slice(0, 120)}`);
  assert(probe.searched.includes('score'), 'search_project_knowledge returned no scored chunk');
  return `${probe.names.length} tools live, source read and routing verified`;
});

// --- summary ---------------------------------------------------------------
rmSync(process.env.REXORA_ORG_DIR, { recursive: true, force: true });
console.log(`\n[ai-os:verify] ${pass} pass, ${fail} fail`);
if (fail > 0) {
  console.log(failures.map((line) => `  - ${line}`).join('\n'));
  process.exit(1);
}
