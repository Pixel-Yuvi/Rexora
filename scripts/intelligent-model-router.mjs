#!/usr/bin/env node
// Intelligent 4-Tier Model Router & Bounded Failover Policy for Rexora.
//
// Complements (never replaces or modifies) scripts/model-routing.mjs and
// ai/model-routing.json. Enforces:
//   - 4-tier routing across verified models discovered from agy.exe + audits
//   - Privacy Firewall: confidential/internal Rexora tasks ONLY route to
//     approved native Google Antigravity models (blocking byom/*, opencode/*,
//     ofm/*, and aihorde)
//   - Bounded Failover: 25s turn timeout (45s heavy), max 2 fallback attempts
//     across healthy verified candidates, loud abort on exhaustion or 429 storm.

import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
export const REGISTRY_FILE = join(ROOT, 'config', 'ai', 'model-registry.json');

export const VALID_CONFIDENTIALITY = new Set(['confidential', 'internal', 'public']);
const RESTRICTED_PREFIXES = ['byom/', 'opencode/', 'ofm/', 'nvidia/', 'beichen/'];
const RESTRICTED_PROVIDERS = new Set([
  'byom',
  'byom_freeai',
  'byom_freellmapi',
  'opencode',
  'ofm',
  'beichen',
  'aihorde',
]);

export class PrivacyFirewallError extends Error {
  constructor(message) {
    super(message);
    this.name = 'PrivacyFirewallError';
    this.code = 'PRIVACY_FIREWALL_BLOCKED';
  }
}

export class FailoverExhaustedError extends Error {
  constructor(message, { code = 'FAILOVER_EXHAUSTED', attempts = [] } = {}) {
    super(message);
    this.name = 'FailoverExhaustedError';
    this.code = code;
    this.attempts = attempts;
  }
}

export function loadModelRegistry(file = REGISTRY_FILE) {
  if (!existsSync(file)) {
    throw new Error(`Model registry missing: ${file}`);
  }
  return JSON.parse(readFileSync(file, 'utf8'));
}

export function isNonConfidentialRestrictedTarget(modelId, provider) {
  const lowerId = String(modelId || '').toLowerCase();
  const lowerProvider = String(provider || '').toLowerCase();
  if (lowerId.includes('aihorde') || RESTRICTED_PROVIDERS.has(lowerProvider)) {
    return true;
  }
  return RESTRICTED_PREFIXES.some((prefix) => lowerId.startsWith(prefix));
}

function assertConfidentialityAllowed(confidentiality, modelId, provider) {
  if (!VALID_CONFIDENTIALITY.has(confidentiality)) {
    throw new Error(
      `Invalid confidentiality "${confidentiality}". Expected confidential, internal, or public.`,
    );
  }
  if (
    (confidentiality === 'confidential' || confidentiality === 'internal') &&
    isNonConfidentialRestrictedTarget(modelId, provider)
  ) {
    throw new PrivacyFirewallError(
      `Privacy Firewall blocked "${modelId}" for "${confidentiality}" task. Only native Antigravity models are permitted for confidential or internal Rexora code/secrets.`,
    );
  }
}

function resolveTierId(taskType, registry) {
  if (registry.tiers?.[taskType]) return taskType;
  const mapped = registry.taskTypes?.[taskType];
  if (mapped && registry.tiers?.[mapped]) return mapped;
  throw new Error(
    `Unknown taskType "${taskType}". Known taskTypes: ${Object.keys(registry.taskTypes || {}).join(', ')}`,
  );
}

function buildModelMap(registry) {
  const map = new Map();
  for (const model of registry.models || []) {
    map.set(model.id, model);
  }
  return map;
}

function isModelEligible(model, { confidentiality, allowPaid }) {
  if (!model || model.available !== true) return false;
  if (model.billing === 'paid' && allowPaid !== true) return false;
  if (confidentiality === 'confidential' || confidentiality === 'internal') {
    if (isNonConfidentialRestrictedTarget(model.id, model.provider)) return false;
    return (
      model.provider === 'antigravity' &&
      Array.isArray(model.confidentialityAllowed) &&
      model.confidentialityAllowed.includes(confidentiality)
    );
  }
  return (
    Array.isArray(model.confidentialityAllowed) &&
    model.confidentialityAllowed.includes('public')
  );
}

function orderCandidatesForTier(tierId, registry, modelMap, options) {
  const tier = registry.tiers[tierId];
  const { confidentiality, allowPaid, authorFamily } = options;
  const orderedIds = [];

  if (tier.crossFamilyReviewerSplit && authorFamily) {
    const preferredReviewer = tier.crossFamilyReviewerSplit[String(authorFamily).toLowerCase()];
    if (preferredReviewer) orderedIds.push(preferredReviewer);
  }

  for (const id of tier.nativeCandidates || []) {
    if (!orderedIds.includes(id)) orderedIds.push(id);
  }

  if (confidentiality === 'public') {
    for (const id of tier.publicByomCandidates || []) {
      if (!orderedIds.includes(id)) orderedIds.push(id);
    }
  }

  const eligible = [];
  const seen = new Set();
  for (const id of orderedIds) {
    if (seen.has(id)) continue;
    const model = modelMap.get(id);
    if (isModelEligible(model, { confidentiality, allowPaid })) {
      seen.add(id);
      eligible.push(model);
    }
  }

  if (registry.supervisorPolicy?.adjacentTierEscalationAllowed !== false) {
    for (const adjTierId of tier.adjacentTiers || []) {
      const adjTier = registry.tiers?.[adjTierId];
      if (!adjTier) continue;
      for (const id of adjTier.nativeCandidates || []) {
        if (seen.has(id)) continue;
        const model = modelMap.get(id);
        if (isModelEligible(model, { confidentiality, allowPaid })) {
          seen.add(id);
          eligible.push(model);
        }
      }
    }
  }

  return eligible;
}

export function selectRoute(
  taskType,
  {
    confidentiality = 'confidential',
    allowPaid = false,
    authorFamily,
    preferredModel,
    registry = loadModelRegistry(),
  } = {},
) {
  if (!VALID_CONFIDENTIALITY.has(confidentiality)) {
    throw new Error(
      `Invalid confidentiality "${confidentiality}". Expected confidential, internal, or public.`,
    );
  }

  const modelMap = buildModelMap(registry);

  if (preferredModel) {
    const preferredRecord = modelMap.get(preferredModel);
    assertConfidentialityAllowed(confidentiality, preferredModel, preferredRecord?.provider);
    if (!preferredRecord) {
      throw new Error(`Preferred model "${preferredModel}" does not exist in registry.`);
    }
    if (!isModelEligible(preferredRecord, { confidentiality, allowPaid })) {
      throw new Error(
        `Preferred model "${preferredModel}" is unavailable (${preferredRecord.status}) or requires --allow-paid.`,
      );
    }
  }

  const tierId = resolveTierId(taskType, registry);
  const tier = registry.tiers[tierId];
  const policy = registry.supervisorPolicy || {};
  const maxFallbackAttempts = Math.min(Number(policy.maxFallbackAttempts ?? 2), 2);
  const turnTimeoutMs =
    tier.turnTimeoutMs ??
    (tierId === 'tier_3_reasoning' || tierId === 'tier_4_heavy_architecture_audit'
      ? Number(policy.heavyTurnTimeoutMs ?? 45000)
      : Number(policy.defaultTurnTimeoutMs ?? 25000));

  let candidates = orderCandidatesForTier(tierId, registry, modelMap, {
    confidentiality,
    allowPaid,
    authorFamily,
  });

  if (preferredModel) {
    const pref = modelMap.get(preferredModel);
    candidates = [pref, ...candidates.filter((c) => c.id !== pref.id)];
  }

  if (candidates.length === 0) {
    throw new FailoverExhaustedError(
      `No healthy eligible models available for task "${taskType}" (${tierId}, confidentiality=${confidentiality}).`,
      { code: 'NO_ELIGIBLE_MODELS', attempts: [] },
    );
  }

  const primary = candidates[0];
  const fallbacks = candidates.slice(1, 1 + maxFallbackAttempts);

  return {
    taskType,
    tier: tierId,
    tierLabel: tier.label,
    confidentiality,
    turnTimeoutMs,
    maxFallbackAttempts,
    primary: {
      id: primary.id,
      provider: primary.provider,
      family: primary.family,
      billing: primary.billing,
      status: primary.status,
    },
    fallbacks: fallbacks.map((m) => ({
      id: m.id,
      provider: m.provider,
      family: m.family,
      billing: m.billing,
      status: m.status,
    })),
    privacyFirewall: {
      enforced: true,
      blocksExternalFreeModelsForSensitiveWork: true,
    },
  };
}

function isRateLimitError(err) {
  const status = err?.status ?? err?.statusCode;
  const msg = String(err?.message || '').toLowerCase();
  return (
    status === 429 ||
    msg.includes('429') ||
    msg.includes('rate limit') ||
    msg.includes('resource_exhausted')
  );
}

async function runWithTimeout(fn, timeoutMs, candidate) {
  let timer;
  try {
    return await Promise.race([
      Promise.resolve().then(() => fn(candidate, { timeoutMs })),
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          const timeoutErr = new Error(`Turn timed out after ${timeoutMs} ms on ${candidate.id}`);
          timeoutErr.code = 'ETIMEDOUT';
          reject(timeoutErr);
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function runBoundedFailover(taskType, executor, options = {}) {
  const registry = options.registry || loadModelRegistry();
  const plan = selectRoute(taskType, { ...options, registry });
  const timeoutMs = Number(options.turnTimeoutMs ?? plan.turnTimeoutMs);
  const stormThreshold = Number(registry.supervisorPolicy?.rateLimitStormThreshold ?? 2);

  const sequence = [plan.primary, ...plan.fallbacks];
  const attempts = [];
  let consecutiveRateLimits = 0;

  for (let idx = 0; idx < sequence.length; idx += 1) {
    const candidate = sequence[idx];
    const started = Date.now();
    try {
      const result = await runWithTimeout(executor, timeoutMs, {
        ...candidate,
        attempt: idx + 1,
      });
      attempts.push({
        attempt: idx + 1,
        modelId: candidate.id,
        status: 'success',
        latencyMs: Date.now() - started,
      });
      return {
        ok: true,
        taskType,
        tier: plan.tier,
        confidentiality: plan.confidentiality,
        selectedModel: candidate.id,
        fallbackUsed: idx > 0,
        attempts,
        result,
      };
    } catch (err) {
      const rateLimited = isRateLimitError(err);
      consecutiveRateLimits = rateLimited ? consecutiveRateLimits + 1 : 0;
      attempts.push({
        attempt: idx + 1,
        modelId: candidate.id,
        status: err?.code === 'ETIMEDOUT' ? 'timeout' : rateLimited ? 'rate_limited_429' : 'error',
        error: err?.message || String(err),
        latencyMs: Date.now() - started,
      });

      if (consecutiveRateLimits >= stormThreshold) {
        throw new FailoverExhaustedError(
          `Aborted bounded failover for "${taskType}" due to rate-limit storm (${consecutiveRateLimits} consecutive 429s).`,
          { code: 'RATE_LIMIT_STORM', attempts },
        );
      }
    }
  }

  throw new FailoverExhaustedError(
    `Bounded failover exhausted (${attempts.length} attempt(s), max ${plan.maxFallbackAttempts} fallbacks) for "${taskType}".`,
    { code: 'FAILOVER_EXHAUSTED', attempts },
  );
}

export async function simulateFailover(
  taskType,
  {
    confidentiality = 'confidential',
    mode = '429',
    allowPaid = false,
    registry = loadModelRegistry(),
  } = {},
) {
  let callCount = 0;
  try {
    const outcome = await runBoundedFailover(
      taskType,
      async (candidate) => {
        callCount += 1;
        if (mode === 'storm') {
          const err = new Error(`Simulated HTTP 429 RESOURCE_EXHAUSTED on ${candidate.id}`);
          err.status = 429;
          throw err;
        }
        if (callCount === 1) {
          if (mode === 'timeout') {
            const err = new Error(`Simulated turn timeout on ${candidate.id}`);
            err.code = 'ETIMEDOUT';
            throw err;
          }
          const err = new Error(`Simulated HTTP 429 on ${candidate.id}`);
          err.status = 429;
          throw err;
        }
        return { simulatedReply: `Recovered cleanly on ${candidate.id}` };
      },
      { confidentiality, allowPaid, registry, turnTimeoutMs: 500 },
    );
    return outcome;
  } catch (err) {
    if (err instanceof FailoverExhaustedError) {
      return {
        ok: false,
        code: err.code,
        message: err.message,
        attempts: err.attempts,
      };
    }
    throw err;
  }
}

export function auditRegistry(registry = loadModelRegistry()) {
  const errors = [];
  const warnings = [];
  const models = registry.models || [];
  const modelMap = buildModelMap(registry);

  for (const [tierId, tier] of Object.entries(registry.tiers || {})) {
    for (const id of [...(tier.nativeCandidates || []), ...(tier.publicByomCandidates || [])]) {
      const record = modelMap.get(id);
      if (!record) {
        errors.push(`Tier ${tierId} references unknown model "${id}".`);
        continue;
      }
      if ((tier.nativeCandidates || []).includes(id) && record.provider !== 'antigravity') {
        errors.push(`Tier ${tierId} lists non-native model "${id}" inside nativeCandidates.`);
      }
    }
  }

  for (const model of models) {
    if (model.provider === 'byom_freellmapi' && model.available !== false) {
      errors.push(`Offline FreeLLMAPI model "${model.id}" must have available: false.`);
    }
    if (
      isNonConfidentialRestrictedTarget(model.id, model.provider) &&
      Array.isArray(model.confidentialityAllowed) &&
      (model.confidentialityAllowed.includes('confidential') ||
        model.confidentialityAllowed.includes('internal'))
    ) {
      errors.push(`Restricted model "${model.id}" must never allow confidential/internal tasks.`);
    }
    if (model.provider === 'opencode' && model.available !== false) {
      warnings.push(`OpenCode model "${model.id}" marked available despite 2026-12-27 failures.`);
    }
  }

  const byProvider = {};
  for (const m of models) {
    byProvider[m.provider] = (byProvider[m.provider] || 0) + 1;
  }

  return {
    ok: errors.length === 0,
    totalModels: models.length,
    availableCount: models.filter((m) => m.available).length,
    byProvider,
    errors,
    warnings,
  };
}

function getFlagValue(args, name) {
  const idx = args.indexOf(name);
  if (idx === -1 || idx + 1 >= args.length) return undefined;
  return args[idx + 1];
}

async function main() {
  const [command, ...rest] = process.argv.slice(2);
  const registry = loadModelRegistry();

  if (!command || command === 'registry') {
    const summary = auditRegistry(registry);
    console.log(
      JSON.stringify(
        {
          version: registry.version,
          updatedAt: registry.updatedAt,
          tiers: Object.fromEntries(
            Object.entries(registry.tiers).map(([k, v]) => [
              k,
              {
                label: v.label,
                turnTimeoutMs: v.turnTimeoutMs,
                nativeCandidates: v.nativeCandidates,
                publicByomCandidates: v.publicByomCandidates,
              },
            ]),
          ),
          audit: summary,
        },
        null,
        2,
      ),
    );
    return;
  }

  if (command === 'audit') {
    const result = auditRegistry(registry);
    console.log(JSON.stringify(result, null, 2));
    process.exit(result.ok ? 0 : 1);
  }

  if (command === 'route') {
    const taskType = rest[0] && !rest[0].startsWith('--') ? rest[0] : 'implementation';
    const confidentiality = getFlagValue(rest, '--confidentiality') || 'confidential';
    const authorFamily = getFlagValue(rest, '--author-family');
    const preferredModel = getFlagValue(rest, '--preferred-model');
    const allowPaid = rest.includes('--allow-paid') || process.env.REXORA_ALLOW_PAID === '1';
    const plan = selectRoute(taskType, {
      confidentiality,
      allowPaid,
      authorFamily,
      preferredModel,
      registry,
    });
    console.log(JSON.stringify(plan, null, 2));
    return;
  }

  if (command === 'simulate-failover') {
    const taskType = rest[0] && !rest[0].startsWith('--') ? rest[0] : 'implementation';
    const confidentiality = getFlagValue(rest, '--confidentiality') || 'confidential';
    const mode = getFlagValue(rest, '--mode') || '429';
    const allowPaid = rest.includes('--allow-paid') || process.env.REXORA_ALLOW_PAID === '1';
    const outcome = await simulateFailover(taskType, {
      confidentiality,
      mode,
      allowPaid,
      registry,
    });
    console.log(JSON.stringify(outcome, null, 2));
    process.exit(outcome.ok ? 0 : 1);
  }

  console.error(
    'Usage: node scripts/intelligent-model-router.mjs registry | audit | route <taskType> [--confidentiality confidential|internal|public] [--author-family hydrogen|helium] [--allow-paid] | simulate-failover <taskType> [--mode 429|timeout|storm]',
  );
  process.exit(1);
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  main().catch((err) => {
    console.error(`${err.code || 'ERROR'}: ${err.message}`);
    process.exit(1);
  });
}
