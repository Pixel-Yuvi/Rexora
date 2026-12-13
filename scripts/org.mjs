#!/usr/bin/env node
// Command line for the Rexora CEO / worker organisation.
//
//   npm run org -- dashboard
//   npm run org -- delegate --agent backend --role backend --request "Add POST /posts validation" \
//     --scope server/src/routes,server/src/__tests__ --accept "400 on bad body" --verify "npm --prefix server test"
//   npm run org -- handoff t-... --agent backend --investigated "read routes and tests" \
//     --implemented "added zod schema" --files server/src/routes/postRoutes.ts --tests "npm --prefix server test" \
//     --results "17 suites, 114 tests pass"
//   npm run org -- review t-... --by qa --verdict approved --notes "tests re-run"
//
// List values take comma separated text. The ledger records every command.

import {
  delegate,
  assign,
  start,
  handoff,
  requestHelp,
  review,
  integrate,
  listTasks,
  getTask,
  dashboard,
  formatTask,
  listLine,
  exportTasks,
  mainWorktreeRoot,
  ROLES,
  STATUSES,
  OrgError,
} from './org-core.mjs';

function parseArgs(argv) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith('--')) {
      positional.push(arg);
      continue;
    }
    const key = arg.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) {
      flags[key] = true;
      continue;
    }
    flags[key] = next;
    i += 1;
  }
  return { flags, positional };
}

function list(value) {
  if (value === undefined || value === true) return [];
  return String(value)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function text(value, fallback = '') {
  return value === undefined || value === true ? fallback : String(value);
}

function printTask(task) {
  console.log(formatTask(task));
  console.log(`\nnext: ${nextStep(task)}`);
}

function nextStep(task) {
  switch (task.status) {
    case 'queued':
      return `npm run org -- assign ${task.id} --agent ${task.assignedAgent}`;
    case 'assigned':
      return `npm run org -- start ${task.id} --agent ${task.assignedAgent}`;
    case 'in_progress':
      return `npm run org -- handoff ${task.id} --agent ${task.assignedAgent} --investigated "..." --implemented "..."`;
    case 'review':
      return `npm run org -- review ${task.id} --by <different-agent> --verdict approved|rejected --notes "..."`;
    case 'approved':
      return `npm run org -- integrate ${task.id} --by ceo`;
    case 'rejected':
      return 'Read the review notes, fix the cause, then handoff again.';
    case 'blocked':
      return 'Clear the blocker (or delegate its cause), then handoff again.';
    default:
      return 'Task is done. Index the decision if it changed the design.';
  }
}

const { flags, positional } = parseArgs(process.argv.slice(2));
const [command = 'dashboard', id] = positional;

try {
  switch (command) {
    case 'dashboard':
      console.log(dashboard());
      break;
    case 'list': {
      const wanted = list(flags.status);
      const tasks = listTasks().filter((task) => wanted.length === 0 || wanted.includes(task.status));
      console.log(tasks.length === 0 ? 'No tasks yet.' : tasks.map(listLine).join('\n'));
      break;
    }
    case 'show':
      printTask(getTask(id));
      break;
    case 'delegate':
      printTask(
        delegate({
          request: text(flags.request),
          assignedAgent: text(flags.agent),
          role: text(flags.role) || null,
          parentId: text(flags.parent) || null,
          createdBy: text(flags.by, 'ceo'),
          requiredSkills: list(flags.skills),
          requiredTools: list(flags.tools),
          ragContext: list(flags.rag),
          writeScope: list(flags.scope),
          dependsOn: list(flags.depends),
          acceptanceCriteria: list(flags.accept),
          expectedFiles: list(flags.files),
          verification: list(flags.verify),
          priority: text(flags.priority, 'normal'),
        }),
      );
      break;
    case 'assign':
      printTask(assign(id, text(flags.agent)));
      break;
    case 'start':
      printTask(start(id, text(flags.agent)));
      break;
    case 'handoff':
      printTask(
        handoff(id, {
          agent: text(flags.agent),
          investigated: text(flags.investigated),
          implemented: text(flags.implemented),
          filesChanged: list(flags.files),
          knowledgeSources: list(flags.sources),
          skillsUsed: list(flags.skills),
          mcpCalls: list(flags.mcp),
          testsRun: list(flags.tests),
          testResults: text(flags.results),
          remainingIssues: list(flags.open),
          blockers: list(flags.blockers),
          recommendations: list(flags.recommendations),
          requests: list(flags.requests),
        }),
      );
      break;
    case 'request-help':
      printTask(
        requestHelp({
          taskId: id,
          from: text(flags.from),
          to: text(flags.to),
          request: text(flags.request),
          writeScope: list(flags.scope),
          requiredSkills: list(flags.skills),
          acceptanceCriteria: list(flags.accept),
          expectedFiles: list(flags.files),
          verification: list(flags.verify),
        }),
      );
      break;
    case 'review':
      printTask(
        review(id, {
          by: text(flags.by),
          verdict: text(flags.verdict),
          notes: text(flags.notes),
          evidence: text(flags.evidence),
        }),
      );
      break;
    case 'integrate':
      printTask(integrate(id, { by: text(flags.by, 'ceo'), note: text(flags.note) }));
      break;
    case 'export': {
      const result = exportTasks();
      console.log(`wrote ${result.tasks} task row(s) to ${result.file}`);
      break;
    }
    case 'root':
      console.log(mainWorktreeRoot());
      break;
    case 'roles':
      console.log(ROLES.join('\n'));
      break;
    case 'statuses':
      console.log(STATUSES.join('\n'));
      break;
    case 'help':
    default:
      console.log(
        [
          'Rexora organisation CLI',
          '',
          '  dashboard                    milestone, tasks, reviews, blockers, commits, RAG health',
          '  list [--status review,done]  one line per task',
          '  show <id>                    full task, handoff and reviews',
          '  delegate --agent <name> --request "<what>" [--role <role>] [--scope a,b]',
          '           [--skills s1,s2] [--tools t1,t2] [--rag path] [--depends t-id]',
          '           [--accept "criterion"] [--files a,b] [--verify "command"]',
          '  assign <id> --agent <name>',
          '  start <id> --agent <name>',
          '  handoff <id> --agent <name> --investigated "..." --implemented "..." [--files a,b]',
          '           [--sources path:line] [--skills s] [--mcp tool] [--tests "cmd"] [--results "..."]',
          '           [--open "issue"] [--blockers "reason"] [--recommendations "x"]',
          '  request-help <id> --from <agent> --to <agent> --request "..." [--scope a,b]',
          '  review <id> --by <agent> --verdict approved|rejected --notes "..." [--evidence "..."]',
          '  integrate <id> [--by ceo] [--note "..."]',
          '  export                       write planning/ORCHESTRATION_TASKS.md from .org/tasks',
          '  root                         print the main worktree that holds .org and the ledger',
          '',
          `roles: ${ROLES.join(', ')}`,
        ].join('\n'),
      );
      process.exit(command === 'help' || command === 'dashboard' ? 0 : 1);
  }
} catch (error) {
  if (error instanceof OrgError) {
    console.error(`${error.code}: ${error.message}`);
    process.exit(2);
  }
  throw error;
}
