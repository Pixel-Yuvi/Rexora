#!/usr/bin/env node
// Command line for the factory gate. See docs/toolchain/AGENT_FACTORY.md.
//
//   npm run factory:submit -- --agent kilo --task "fix nav" [--files a.ts,b.ts]
//   npm run factory:verify -- <id> --by claude [--full] [--checks typecheck,lint]
//   npm run factory:status -- [id]
//   node scripts/factory.mjs gate <id>

import {
  submitClaim,
  verifyClaim,
  gateClaim,
  factoryStatus,
  formatClaim,
  listChecks,
} from './factory-core.mjs';

function parseArgs(argv) {
  const flags = {};
  const rest = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith('--')) {
      rest.push(arg);
      continue;
    }
    const key = arg.slice(2);
    if (key === 'full') {
      flags.full = true;
      continue;
    }
    const value = argv[i + 1];
    if (value === undefined || value.startsWith('--')) {
      flags[key] = true;
      continue;
    }
    flags[key] = value;
    i += 1;
  }
  return { flags, rest };
}

function printClaim(claim) {
  console.log(formatClaim(claim));
}

const [command, ...argv] = process.argv.slice(2);
const { flags, rest } = parseArgs(argv);

try {
  switch (command) {
    case 'submit': {
      const claim = submitClaim({
        agent: flags.agent,
        task: flags.task,
        summary: flags.summary,
        checks: flags.checks,
        files: flags.files ? String(flags.files).split(',').map((file) => file.trim()) : undefined,
      });
      console.log(`claim ${claim.id} opened by ${claim.agent}`);
      printClaim(claim);
      console.log(`next: npm run factory:verify -- ${claim.id} --by <other-agent>`);
      break;
    }
    case 'verify': {
      const id = rest[0] || flags.id;
      const result = verifyClaim({
        id,
        by: flags.by,
        full: flags.full === true,
        checks: flags.checks,
        notes: flags.notes,
      });
      const word = result.verdict.approved ? 'approved' : 'rejected';
      console.log(`${result.verdict.by} ${word} claim ${result.claim.id}`);
      printClaim(result.claim);
      console.log(`gate: ${result.gate.reason}`);
      break;
    }
    case 'gate': {
      const id = rest[0] || flags.id;
      const result = gateClaim(id);
      console.log(`gate: ${result.gate.reason}`);
      printClaim(result.claim);
      break;
    }
    case 'status': {
      console.log(factoryStatus(rest[0] || flags.id));
      break;
    }
    case 'checks': {
      console.log(`checks: ${listChecks().join(', ')}`);
      break;
    }
    default:
      console.log(
        [
          'Factory gate commands:',
          '  submit --agent <name> --task "<text>" [--summary "<text>"] [--files a,b] [--checks typecheck,lint,tests]',
          '  verify <id> --by <other-agent> [--full] [--checks ...] [--notes "<text>"]',
          '  gate <id>',
          '  status [id]',
          '  checks',
        ].join('\n'),
      );
      process.exit(command ? 1 : 0);
  }
} catch (error) {
  console.error(`factory: ${error.message}`);
  process.exit(1);
}
