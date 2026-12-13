#!/usr/bin/env node
// Model routing and cost control for Rexora agents.
//
// The rule is simple and enforced here, not in a prompt:
//   - a free provider is the default;
//   - a paid provider is refused unless the caller passes allowPaid;
//   - a model whose capability is not verified is never silently used for a
//     task that needs that capability.
//
// Records live in ai/model-routing.json. This script reads that file, checks the
// requested task against it, and prints the plan. It does not call any provider.
//
//   node scripts/model-routing.mjs list
//   node scripts/model-routing.mjs route implementation
//   node scripts/model-routing.mjs route architecture --allow-paid
//   node scripts/model-routing.mjs doctor

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
export const ROUTING_FILE = join(ROOT, 'ai', 'model-routing.json');

export class PaidProviderBlocked extends Error {
  constructor(provider, task) {
    super(
      `Paid provider "${provider}" is blocked for task "${task}". ` +
        'Pass --allow-paid (or set REXORA_ALLOW_PAID=1) and say so in the report.',
    );
    this.name = 'PaidProviderBlocked';
    this.code = 'PAID_PROVIDER_BLOCKED';
  }
}

export function loadRouting(file = ROUTING_FILE) {
  if (!existsSync(file)) throw new Error(`Routing record is missing: ${file}`);
  return JSON.parse(readFileSync(file, 'utf8'));
}

export function providersOf(routing = loadRouting()) {
  return routing.providers || {};
}

export function tasksOf(routing = loadRouting()) {
  return routing.tasks || {};
}

// Pure function: decide, do not call. The caller runs the model.
export function route(taskName, { allowPaid = false, routing, requireVerified = true } = {}) {
  const table = routing || loadRouting();
  const task = table.tasks?.[taskName];
  if (!task) {
    throw new Error(`Unknown task "${taskName}". Known tasks: ${Object.keys(table.tasks || {}).join(', ')}`);
  }
  const providerName = task.provider;
  const provider = table.providers?.[providerName];
  if (!provider) throw new Error(`Task "${taskName}" names an unknown provider "${providerName}"`);

  if (provider.billing === 'paid' && allowPaid !== true) {
    throw new PaidProviderBlocked(providerName, taskName);
  }

  const model = provider.models?.find((entry) => entry.id === task.model);
  if (!model) {
    throw new Error(`Task "${taskName}" names model "${task.model}", which provider "${providerName}" does not list`);
  }

  const needed = task.needs || [];
  const gaps = needed.filter((capability) => model.capabilities?.[capability] !== 'verified');
  if (requireVerified && gaps.length > 0) {
    throw new Error(
      `Model "${model.id}" has no verified ${gaps.join(', ')} capability. ` +
        'Run a capability probe and record it in ai/model-routing.json before routing this task.',
    );
  }

  return {
    task: taskName,
    provider: providerName,
    billing: provider.billing,
    model: model.id,
    baseUrl: provider.baseUrl,
    transport: provider.transport,
    paidOptIn: provider.billing === 'paid',
    needs: needed,
    unverified: gaps,
    fallback: task.fallback || null,
    note: task.note || '',
  };
}

function list() {
  const table = loadRouting();
  console.log('Providers');
  for (const [name, provider] of Object.entries(table.providers || {})) {
    console.log(
      `  ${name.padEnd(10)} ${String(provider.billing).padEnd(5)} ${provider.status.padEnd(14)} ${provider.baseUrl}`,
    );
    for (const model of provider.models || []) {
      const caps = Object.entries(model.capabilities || {})
        .map(([key, value]) => `${key}=${value}`)
        .join(' ');
      console.log(`    - ${model.id.padEnd(42)} ${caps}`);
    }
  }
  console.log('\nTasks');
  for (const [name, task] of Object.entries(table.tasks || {})) {
    console.log(`  ${name.padEnd(18)} ${task.provider}/${task.model}  needs: ${(task.needs || []).join(', ') || 'none'}`);
  }
}

function doctor() {
  const table = loadRouting();
  let problems = 0;
  for (const [name, provider] of Object.entries(table.providers || {})) {
    if (provider.billing === 'paid' && provider.optIn !== true) {
      console.log(`FAIL ${name}: paid provider must set "optIn": true`);
      problems += 1;
      continue;
    }
    if (provider.billing === 'free' && provider.optIn === true) {
      console.log(`WARN ${name}: free provider marked opt-in`);
    }
    const verified = (provider.models || []).filter((model) =>
      Object.values(model.capabilities || {}).includes('verified'),
    );
    console.log(
      `PASS ${name}: ${(provider.models || []).length} model(s), ${verified.length} with a verified capability, ` +
        `status ${provider.status}`,
    );
  }
  const taskMissingModel = Object.entries(table.tasks || {}).filter(([, task]) => {
    const provider = table.providers?.[task.provider];
    return !provider?.models?.some((model) => model.id === task.model);
  });
  for (const [name, task] of taskMissingModel) {
    console.log(`FAIL ${name}: provider ${task.provider} has no model ${task.model}`);
    problems += 1;
  }
  console.log(problems === 0 ? 'PASS routing table is consistent' : `FAIL ${problems} problem(s)`);
  process.exit(problems === 0 ? 0 : 1);
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  const [command, ...rest] = process.argv.slice(2);
  const allowPaid = rest.includes('--allow-paid') || process.env.REXORA_ALLOW_PAID === '1';
  try {
    if (command === 'list' || !command) {
      list();
    } else if (command === 'doctor') {
      doctor();
    } else if (command === 'route') {
      const plan = route(rest[0], { allowPaid });
      console.log(JSON.stringify(plan, null, 2));
    } else {
      console.error('Usage: node scripts/model-routing.mjs list | doctor | route <task> [--allow-paid]');
      process.exit(1);
    }
  } catch (error) {
    console.error(`${error.code || 'ERROR'}: ${error.message}`);
    process.exit(1);
  }
}
