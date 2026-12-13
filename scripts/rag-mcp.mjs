#!/usr/bin/env node
// Local RAG, factory gate, organisation queue and model routing over MCP.
// No network, no key. The index refreshes itself when a source file changes.
//
// Knowledge tools (read only):
//   search_project_knowledge(query, k, category?)   any chunk, category filter
//   get_source_context(path, start?, end?, context?) exact current lines from disk
//   get_architecture_context(query?)                docs/architecture + root architecture docs
//   search_decisions(query, k?)                     planning/DECISION_LOG.md and the planning folder
//   search_security_findings(query, k?)             security docs and reports
//   search_skill_instructions(query, k?)            .agents/skills/*/SKILL.md
//   get_test_evidence(query?, k?)                   e2e tests, server tests and test reports
//   search_previous_agent_work(query, k?)           root reports, ledgers and handoff docs
//   repo_overview() / rag_refresh()                 index size and forced rebuild
//
// Workforce tools (write to .org/, never to source):
//   org_delegate, org_assign, org_start, org_handoff, org_request_help,
//   org_review, org_integrate, org_status, org_dashboard
//
// Gate and routing tools:
//   factory_submit, factory_verify, factory_status, model_route

import { createInterface } from 'node:readline';
import {
  search,
  searchFiltered,
  searchProjectKnowledge,
  assessRetrieval,
  getContext,
  indexOverview,
  indexStats,
  ensureFresh,
  CATEGORIES,
} from './rag-core.mjs';
import {
  submitClaim,
  verifyClaim,
  factoryStatus,
  formatClaim,
  loadClaim,
  listChecks,
} from './factory-core.mjs';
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
  ROLES,
} from './org-core.mjs';
import { route, PaidProviderBlocked, loadRouting } from './model-routing.mjs';

const str = (value, fallback = '') => (value === undefined || value === null ? fallback : String(value));
const arr = (value) => (Array.isArray(value) ? value.filter(Boolean).map(String) : value ? [String(value)] : []);

const TOOLS = [
  {
    name: 'search_project_knowledge',
    description:
      'Search this repository by keyword and return the best matching chunks with file path, line range, category, commit and content hash. Use it before you edit a file you have not read. The index rebuilds itself when a file changed.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'What to find, in plain words or symbols.' },
        k: { type: 'number', description: 'How many chunks. Default 8, max 25.' },
        category: {
          type: 'string',
          description: `Optional source filter: ${CATEGORIES.join(', ')}`,
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'search_codebase',
    description:
      'Alias of search_project_knowledge, kept so older agent instructions and docs keep working. Same result set.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        k: { type: 'number', description: 'Default 8, max 25.' },
      },
      required: ['query'],
    },
  },
  {
    name: 'get_source_context',
    description:
      'Read exact current lines from one repository file, with line numbers. Refuses paths outside the repository and files on the secret denylist.',
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Repository relative path, for example src/app/page.tsx' },
        start: { type: 'number', description: 'First line. Default 1.' },
        end: { type: 'number', description: 'Last line. Default start + 59.' },
        context: { type: 'number', description: 'Extra lines before and after. Max 80.' },
      },
      required: ['path'],
    },
  },
  {
    name: 'get_architecture_context',
    description: 'Retrieve architecture, data flow, schema and design documents for a topic.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Topic, for example "workspace isolation" or "media upload".' },
        k: { type: 'number', description: 'How many chunks. Default 6.' },
      },
    },
  },
  {
    name: 'search_decisions',
    description: 'Search the decision log and the planning folder for earlier decisions and their reasons.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        k: { type: 'number', description: 'Default 5.' },
      },
      required: ['query'],
    },
  },
  {
    name: 'search_security_findings',
    description: 'Search security policies, audits, scans and findings before touching auth, RLS or storage.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        k: { type: 'number', description: 'Default 5.' },
      },
      required: ['query'],
    },
  },
  {
    name: 'search_skill_instructions',
    description: 'Find the right skill file (.agents/skills/*/SKILL.md) for a task before you start it.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        k: { type: 'number', description: 'Default 5.' },
      },
      required: ['query'],
    },
  },
  {
    name: 'get_test_evidence',
    description: 'Find tests and test reports for a topic, so a claim can point at real evidence.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Topic. Leave empty for the test reports.' },
        k: { type: 'number', description: 'Default 6.' },
      },
    },
  },
  {
    name: 'search_previous_agent_work',
    description:
      'Search earlier handoff reports, ledgers and audits for work already done, so a new agent does not repeat or contradict it.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        k: { type: 'number', description: 'Default 6.' },
      },
      required: ['query'],
    },
  },
  {
    name: 'repo_overview',
    description: 'Report index size, categories, commit and build time.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'rag_refresh',
    description: 'Rebuild the index now and report its size, including reused and new files.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'org_delegate',
    description:
      'CEO tool. Create a task for a specialist with request, skills, tools, RAG context, write scope, dependencies, acceptance criteria and verification. Refuses a write scope that overlaps another active task from a different agent.',
    inputSchema: {
      type: 'object',
      properties: {
        request: { type: 'string' },
        assignedAgent: { type: 'string' },
        role: { type: 'string', description: ROLES.join(', ') },
        createdBy: { type: 'string', description: 'Default ceo' },
        requiredSkills: { type: 'array', items: { type: 'string' } },
        requiredTools: { type: 'array', items: { type: 'string' } },
        ragContext: { type: 'array', items: { type: 'string' } },
        writeScope: { type: 'array', items: { type: 'string' } },
        dependsOn: { type: 'array', items: { type: 'string' } },
        acceptanceCriteria: { type: 'array', items: { type: 'string' } },
        expectedFiles: { type: 'array', items: { type: 'string' } },
        verification: { type: 'array', items: { type: 'string' } },
      },
      required: ['request', 'assignedAgent'],
    },
  },
  {
    name: 'org_assign',
    description: 'Give a queued task to an agent, with a write-scope check.',
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'string' }, agent: { type: 'string' } },
      required: ['id', 'agent'],
    },
  },
  {
    name: 'org_start',
    description: 'Start an assigned task. Refuses when a dependency is not done.',
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'string' }, agent: { type: 'string' } },
      required: ['id', 'agent'],
    },
  },
  {
    name: 'org_handoff',
    description:
      'Worker tool. Return the structured report: what you investigated, what you implemented, files, sources, skills, MCP calls, tests, results, remaining issues, blockers and requests. Files outside the agreed scope are refused.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        agent: { type: 'string' },
        investigated: { type: 'string' },
        implemented: { type: 'string' },
        filesChanged: { type: 'array', items: { type: 'string' } },
        knowledgeSources: { type: 'array', items: { type: 'string' } },
        skillsUsed: { type: 'array', items: { type: 'string' } },
        mcpCalls: { type: 'array', items: { type: 'string' } },
        testsRun: { type: 'array', items: { type: 'string' } },
        testResults: { type: 'string' },
        remainingIssues: { type: 'array', items: { type: 'string' } },
        blockers: { type: 'array', items: { type: 'string' } },
        recommendations: { type: 'array', items: { type: 'string' } },
        requests: { type: 'array', items: { type: 'string' } },
      },
      required: ['id', 'investigated', 'implemented'],
    },
  },
  {
    name: 'org_request_help',
    description:
      'Worker tool. Ask another specialist for work. Creates a child task so the request is tracked, not lost in chat.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Your task id' },
        from: { type: 'string' },
        to: { type: 'string' },
        request: { type: 'string' },
        writeScope: { type: 'array', items: { type: 'string' } },
        requiredSkills: { type: 'array', items: { type: 'string' } },
        acceptanceCriteria: { type: 'array', items: { type: 'string' } },
        verification: { type: 'array', items: { type: 'string' } },
      },
      required: ['id', 'from', 'to', 'request'],
    },
  },
  {
    name: 'org_review',
    description:
      'Review another agent handoff. Refuses self-review. A rejection needs notes. Approval moves the task to integrate.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        by: { type: 'string' },
        verdict: { type: 'string', description: 'approved or rejected' },
        notes: { type: 'string' },
        evidence: { type: 'string' },
      },
      required: ['id', 'by', 'verdict'],
    },
  },
  {
    name: 'org_integrate',
    description: 'CEO tool. Mark an approved task as integrated and done.',
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'string' }, by: { type: 'string' }, note: { type: 'string' } },
      required: ['id'],
    },
  },
  {
    name: 'org_status',
    description: 'List tasks, or show one task with its handoff and reviews.',
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'string' }, status: { type: 'string' } },
    },
  },
  {
    name: 'org_dashboard',
    description: 'Project health: milestone, task states, pending reviews, blockers, recent commits, RAG index.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'model_route',
    description:
      'Return the model plan for a task. Free providers are the default. A paid provider is refused unless allowPaid is true. A capability is only usable when the routing record says verified.',
    inputSchema: {
      type: 'object',
      properties: {
        task: { type: 'string', description: 'Task name from ai/model-routing.json' },
        allowPaid: { type: 'boolean', description: 'Explicit paid opt-in. Default false.' },
      },
      required: ['task'],
    },
  },
  {
    name: 'factory_submit',
    description:
      'Open a claim after you change files. The claim holds the files you touched and their hashes. A different agent must verify it before the gate approves it.',
    inputSchema: {
      type: 'object',
      properties: {
        agent: { type: 'string' },
        task: { type: 'string' },
        summary: { type: 'string' },
        files: { type: 'array', items: { type: 'string' } },
        checks: {
          type: 'array',
          items: { type: 'string' },
          description: `Default: typecheck, lint, tests. Available: ${listChecks().join(', ')}.`,
        },
      },
      required: ['agent', 'task'],
    },
  },
  {
    name: 'factory_verify',
    description:
      'Verify another agent claim: re-run the checks, compare file hashes, record a verdict. You cannot verify your own claim.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        by: { type: 'string' },
        full: { type: 'boolean' },
        checks: { type: 'array', items: { type: 'string' } },
        notes: { type: 'string' },
      },
      required: ['id', 'by'],
    },
  },
  {
    name: 'factory_status',
    description: 'List open claims with their verdicts, or show one claim in full.',
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'string' } },
    },
  },
];

function render(rows, empty = 'No match. Try other words, or call rag_refresh.') {
  if (rows.length === 0) return empty;
  return rows
    .map(
      (row) =>
        `${row.path}:${row.lines}  score ${row.score}  category ${row.category}  commit ${row.commit}  ` +
        `sha ${row.sha}  file ${row.fileHash || '-'}  retrieved ${row.retrievedAt || '-'}\n` +
        '```\n' +
        row.text +
        '\n```',
    )
    .join('\n\n');
}

// One retrieval reply = the verdict line, then the evidence. The verdict is a
// count of query terms found in the returned text, not a model opinion.
function evidenceHeader(assessment) {
  if (!assessment) return '';
  const missing = (assessment.missingTerms || []).slice(0, 8).join(', ');
  return (
    `retrieval: ${assessment.verdict}\n` +
    `terms ${assessment.matchedTerms?.length ?? 0}/${assessment.terms ?? 0} present` +
    `${missing ? ` (missing: ${missing})` : ''}  coverage ${assessment.coverage}  top score ${assessment.topScore}  ` +
    `measured ${assessment.retrievedAt}${assessment.sourceAndDoc ? '  [document and source both matched: open the source for implementation facts]' : ''}\n` +
    `${assessment.preference}\n`
  );
}

function knowledge(args, options) {
  const k = Math.min(Math.max(Number(args?.k) || options.defaultK || 8, 1), 25);
  const query = str(args?.query).trim();
  if (!query && !options.allowEmpty) return 'Give a query.';
  const { results, assessment } = searchProjectKnowledge(query, k, options.filters || {});
  if (results.length === 0) {
    return (
      `retrieval: ABSTAIN — no chunk matched the query terms.\n` +
      'Do not invent a source. Try other words, widen the category, or read the file path you already know with get_source_context.'
    );
  }
  return `${evidenceHeader(assessment)}\n${render(results)}`;
}

// Keep the information even when a caller asks for one category only.
function filteredKnowledge(args, filters) {
  const k = Math.min(Math.max(Number(args?.k) || 6, 1), 25);
  const query = str(args?.query).trim();
  if (!query) return 'Give a query.';
  const rows = searchFiltered(query, k, filters);
  return rows.length === 0 ? 'retrieval: ABSTAIN — no chunk in this filter matched.' : render(rows);
}

function architecture(args) {
  const k = Math.min(Math.max(Number(args?.k) || 6, 1), 25);
  const query = str(args?.query).trim() || 'architecture module boundaries data flow';
  const rows = searchFiltered(query, k, {
    prefix: ['docs/architecture/', 'ARCHITECTURE.md', 'DATA_FLOW.md', 'DATABASE_SCHEMA.md', 'PROJECT.md', 'docs/INDEX.md'],
  });
  if (rows.length > 0) return `retrieval: USE\n${render(rows)}`;
  return filteredKnowledge({ query, k }, { category: 'documentation' });
}

function decisions(args) {
  return knowledge(args, {
    defaultK: 5,
    filters: { prefix: ['planning/', 'docs/adr/', 'docs/toolchain/'] },
  });
}

function security(args) {
  return knowledge(args, {
    defaultK: 5,
    filters: {
      prefix: [
        'docs/security/',
        'docs/audits/',
        'SECURITY.md',
        'SECURITY_POLICY.md',
        'REXORA_PUBLIC_RELEASE_SECURITY_REPORT.md',
        'ACCEPTABLE_USE_POLICY.md',
      ],
    },
  });
}

function skills(args) {
  return knowledge(args, { defaultK: 5, filters: { category: 'skill' } });
}

function tests(args) {
  const k = Math.min(Math.max(Number(args?.k) || 6, 1), 25);
  const query = str(args?.query).trim() || 'test report suite passed';
  const rows = searchFiltered(query, k, {
    prefix: ['e2e/', 'server/src/__tests__/', 'docs/reports/', 'REXORA_VERIFICATION_REPORT.md', 'TESTING_GUIDE.md'],
  });
  if (rows.length > 0) return render(rows);
  return render(searchFiltered(query, k, { category: 'test' }), 'No test evidence matched.');
}

function previousWork(args) {
  return knowledge(args, {
    defaultK: 6,
    filters: {
      prefix: [
        'REXORA_',
        'PHANTOM_',
        'AI_USAGE_',
        'AUTHORS.md',
        'planning/FACTORY_LEDGER.md',
        'planning/ORCHESTRATION_LEDGER.md',
        'planning/EXECUTION_TRACKER.md',
        'docs/toolchain/',
        'docs/reports/',
      ],
    },
  });
}

function callTool(name, args) {
  switch (name) {
    case 'repo_overview': {
      const info = indexOverview();
      return [
        `Index built ${info.builtAt}${info.refreshedNow ? ' (refreshed now)' : ''}`,
        `commit: ${info.commit}`,
        `files: ${info.files}`,
        `chunks: ${info.chunks}`,
        `terms: ${info.terms}`,
        `categories: ${Object.entries(info.categories)
          .map(([key, value]) => `${key}=${value}`)
          .join(' ')}`,
        `root: ${info.root}`,
      ].join('\n');
    }
    case 'rag_refresh': {
      const built = ensureFresh({ force: true });
      const stats = indexStats();
      return (
        `index: ${built.files} files, ${built.chunks} chunks, ${built.terms} terms in ${built.ms} ms\n` +
        `commit ${stats.commit} | reused ${built.reusedFiles} files, read ${built.newFiles}, ` +
        `removed ${built.removedFiles}, skipped ${built.skippedSecretFiles} secret-like`
      );
    }
    case 'search_codebase':
    case 'search_project_knowledge':
      return knowledge(args, { defaultK: 8, filters: { category: str(args?.category) || null } });
    case 'get_source_context': {
      const result = getContext(args?.path, args?.start, args?.end, args?.context);
      return (
        `${result.path}:${result.start}-${result.end} of ${result.totalLines}  category ${result.category}  ` +
        `commit ${result.commit}  sha ${result.sha}\n` +
        '```\n' +
        result.text +
        '\n```'
      );
    }
    case 'get_architecture_context':
      return architecture(args);
    case 'search_decisions':
      return decisions(args);
    case 'search_security_findings':
      return security(args);
    case 'search_skill_instructions':
      return skills(args);
    case 'get_test_evidence':
      return tests(args);
    case 'search_previous_agent_work':
      return previousWork(args);
    case 'org_delegate':
      return `${formatTask(
        delegate({
          request: args?.request,
          assignedAgent: args?.assignedAgent,
          role: args?.role,
          createdBy: args?.createdBy,
          requiredSkills: arr(args?.requiredSkills),
          requiredTools: arr(args?.requiredTools),
          ragContext: arr(args?.ragContext),
          writeScope: arr(args?.writeScope),
          dependsOn: arr(args?.dependsOn),
          acceptanceCriteria: arr(args?.acceptanceCriteria),
          expectedFiles: arr(args?.expectedFiles),
          verification: arr(args?.verification),
        }),
      )}\nnext: org_assign, then org_start.`;
    case 'org_assign':
      return formatTask(assign(args?.id, args?.agent));
    case 'org_start':
      return formatTask(start(args?.id, args?.agent));
    case 'org_handoff':
      return formatTask(
        handoff(args?.id, {
          agent: args?.agent,
          investigated: args?.investigated,
          implemented: args?.implemented,
          filesChanged: arr(args?.filesChanged),
          knowledgeSources: arr(args?.knowledgeSources),
          skillsUsed: arr(args?.skillsUsed),
          mcpCalls: arr(args?.mcpCalls),
          testsRun: arr(args?.testsRun),
          testResults: args?.testResults,
          remainingIssues: arr(args?.remainingIssues),
          blockers: arr(args?.blockers),
          recommendations: arr(args?.recommendations),
          requests: arr(args?.requests),
        }),
      );
    case 'org_request_help':
      return formatTask(
        requestHelp({
          taskId: args?.id,
          from: args?.from,
          to: args?.to,
          request: args?.request,
          writeScope: arr(args?.writeScope),
          requiredSkills: arr(args?.requiredSkills),
          acceptanceCriteria: arr(args?.acceptanceCriteria),
          verification: arr(args?.verification),
        }),
      );
    case 'org_review':
      return formatTask(
        review(args?.id, {
          by: args?.by,
          verdict: args?.verdict,
          notes: args?.notes,
          evidence: args?.evidence,
        }),
      );
    case 'org_integrate':
      return formatTask(integrate(args?.id, { by: args?.by || 'ceo', note: args?.note }));
    case 'org_status': {
      if (args?.id) return formatTask(getTask(String(args.id)));
      const wanted = str(args?.status);
      const tasks = listTasks().filter((task) => !wanted || task.status === wanted);
      return tasks.length === 0 ? 'No tasks yet. Call org_delegate first.' : tasks.map(listLine).join('\n');
    }
    case 'org_dashboard':
      return dashboard();
    case 'model_route': {
      try {
        return JSON.stringify(route(str(args?.task), { allowPaid: args?.allowPaid === true }), null, 2);
      } catch (error) {
        if (error instanceof PaidProviderBlocked) return `${error.code}: ${error.message}`;
        return `ROUTING_ERROR: ${error.message}\nKnown tasks: ${Object.keys(loadRouting().tasks || {}).join(', ')}`;
      }
    }
    case 'factory_submit': {
      const claim = submitClaim({
        agent: args?.agent,
        task: args?.task,
        summary: args?.summary,
        files: args?.files,
        checks: args?.checks,
      });
      return `${formatClaim(claim)}\n\nnext: call factory_verify with id ${claim.id} and a different agent name.`;
    }
    case 'factory_verify': {
      const result = verifyClaim({
        id: args?.id,
        by: args?.by,
        full: args?.full === true,
        checks: args?.checks,
        notes: args?.notes,
      });
      return `${formatClaim(result.claim)}\ngate: ${result.gate.reason}`;
    }
    case 'factory_status':
      return args?.id ? formatClaim(loadClaim(String(args.id))) : factoryStatus();
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

function reply(id, result) {
  process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id, result })}\n`);
}
function fail(id, code, message) {
  process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id, error: { code, message } })}\n`);
}

const rl = createInterface({ input: process.stdin });
rl.on('line', (line) => {
  const text = line.trim();
  if (!text) return;
  let msg;
  try {
    msg = JSON.parse(text);
  } catch {
    return;
  }
  if (msg.id === undefined) return; // notification
  try {
    switch (msg.method) {
      case 'initialize':
        reply(msg.id, {
          protocolVersion: msg.params?.protocolVersion || '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: 'rexora-ai-os', version: '2.0.0' },
        });
        break;
      case 'tools/list':
        reply(msg.id, { tools: TOOLS });
        break;
      case 'tools/call': {
        const out = callTool(msg.params?.name, msg.params?.arguments || {});
        reply(msg.id, { content: [{ type: 'text', text: out }] });
        break;
      }
      default:
        fail(msg.id, -32601, `Method not found: ${msg.method}`);
    }
  } catch (error) {
    fail(msg.id, -32000, error.message);
  }
});
