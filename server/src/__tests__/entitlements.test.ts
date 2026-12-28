import express from 'express';
import request from 'supertest';
import {
  EntitlementsService,
  evaluateTrialState,
  resolveFeatureFlags,
} from '../services/entitlementsService.js';
import { entitlementsRoutes } from '../routes/entitlementsRoutes.js';
import { errorHandler } from '../middlewares/errorHandler.js';
import { NotFoundError } from '../utils/problemDetails.js';

function buildTestApp() {
  const app = express();
  app.use(express.json());
  app.use('/api/v1/entitlements', entitlementsRoutes);
  app.use((req, _res, next) => {
    next(new NotFoundError(`Endpoint not found: ${req.method} ${req.originalUrl || req.url}`));
  });
  app.use(errorHandler);
  return app;
}

describe('Plan & Entitlements Service', () => {
  const service = new EntitlementsService();

  it('defaults to free_self_hosted with zero artificial limits, zero fake countdowns, and zero billing prompts', () => {
    const result = service.getCurrentEntitlements({ env: {} });

    expect(result.edition).toBe('self_hosted');
    expect(result.activePlan).toBe('free_self_hosted');
    expect(result.featureFlags).toEqual({
      hostedInfrastructureEnabled: false,
      hostedTrialEnabled: false,
      paidPlansEnabled: false,
      billingCheckoutEnabled: false,
    });
    expect(result.billing).toEqual({
      paymentRequired: false,
      checkoutAvailable: false,
      upgradePromptEnabled: false,
      liveChargesEnabled: false,
      paymentProcessor: null,
    });
    expect(result.trial).toMatchObject({
      applicable: false,
      trialStatus: 'disabled',
      trialStart: null,
      trialEnd: null,
      daysRemaining: null,
      isExpired: false,
    });
    expect(result.responsibilities.server).toBe('user');
    expect(result.responsibilities.database).toBe('user');
    expect(result.responsibilities.mediaStorage).toBe('user');
    expect(result.responsibilities.socialOAuthKeys).toBe('user');
    expect(result.responsibilities.aiProviderKeys).toBe('user');
    expect(result.entitlements.managedHosting).toBe(false);
    expect(result.entitlements.byoApiKeys).toBe(true);

    for (const quota of Object.values(result.quotas)) {
      expect(quota.limit).toBeNull();
      expect(quota.enforced).toBe(false);
    }
  });

  it('blocks trial and paid flags when REXORA_HOSTED_INFRA_ENABLED is not true', () => {
    const flags = resolveFeatureFlags({
      REXORA_EDITION_MODE: 'hosted',
      REXORA_HOSTED_TRIAL_ENABLED: 'true',
      REXORA_PAID_PLANS_ENABLED: 'true',
    });

    expect(flags.hostedInfrastructureEnabled).toBe(false);
    expect(flags.hostedTrialEnabled).toBe(false);
    expect(flags.paidPlansEnabled).toBe(false);
    expect(flags.billingCheckoutEnabled).toBe(false);

    const evaluation = service.getCurrentEntitlements({
      env: {
        REXORA_EDITION_MODE: 'hosted',
        REXORA_HOSTED_TRIAL_ENABLED: 'true',
        REXORA_PAID_PLANS_ENABLED: 'true',
      },
      workspaceTrial: {
        planTier: 'basic_hosted_trial',
        trialStart: '2026-12-01T00:00:00.000Z',
        trialEnd: '2026-12-31T00:00:00.000Z',
      },
      now: new Date('2026-12-10T00:00:00.000Z'),
    });

    expect(evaluation.activePlan).toBe('free_self_hosted');
    expect(evaluation.edition).toBe('self_hosted');
    expect(evaluation.trial.trialStatus).toBe('disabled');
    expect(evaluation.trial.trialStart).toBeNull();
    expect(evaluation.trial.trialEnd).toBeNull();
    expect(evaluation.trial.daysRemaining).toBeNull();
  });

  it('models basic_hosted_trial states accurately only when hosted infrastructure and trial flag are both enabled', () => {
    const envFlags: NodeJS.ProcessEnv = {
      REXORA_EDITION_MODE: 'hosted',
      REXORA_HOSTED_INFRA_ENABLED: 'true',
      REXORA_HOSTED_TRIAL_ENABLED: 'true',
      REXORA_DEFAULT_TRIAL_DAYS: '14',
    };
    const flags = resolveFeatureFlags(envFlags);

    // Missing timestamps -> not_started, never fabricated
    expect(evaluateTrialState({ planTier: 'basic_hosted_trial' }, flags)).toMatchObject({
      applicable: true,
      trialStatus: 'not_started',
      trialStart: null,
      trialEnd: null,
      daysRemaining: null,
      isExpired: false,
    });

    // Inverted timestamps -> not_started
    expect(
      evaluateTrialState(
        {
          planTier: 'basic_hosted_trial',
          trialStart: '2026-12-20T00:00:00.000Z',
          trialEnd: '2026-12-10T00:00:00.000Z',
        },
        flags,
        new Date('2026-12-15T00:00:00.000Z'),
      ),
    ).toMatchObject({
      applicable: true,
      trialStatus: 'not_started',
      daysRemaining: null,
      isExpired: false,
    });

    // Before start -> not_started (no pre-start countdown)
    expect(
      evaluateTrialState(
        {
          planTier: 'basic_hosted_trial',
          trialStart: '2026-12-20T00:00:00.000Z',
          trialEnd: '2027-01-03T00:00:00.000Z',
        },
        flags,
        new Date('2026-12-15T00:00:00.000Z'),
      ),
    ).toMatchObject({
      applicable: true,
      trialStatus: 'not_started',
      daysRemaining: null,
      isExpired: false,
    });

    // Active window -> exact rounded-up days remaining
    const activeEval = service.getCurrentEntitlements({
      env: envFlags,
      workspaceTrial: {
        planTier: 'basic_hosted_trial',
        trialStart: '2026-12-01T00:00:00.000Z',
        trialEnd: '2026-12-15T00:00:00.000Z',
      },
      now: new Date('2026-12-10T12:00:00.000Z'),
    });
    expect(activeEval.activePlan).toBe('basic_hosted_trial');
    expect(activeEval.edition).toBe('hosted');
    expect(activeEval.trial).toMatchObject({
      applicable: true,
      trialStatus: 'active',
      daysRemaining: 5,
      isExpired: false,
    });
    expect(activeEval.quotas.workspaces).toMatchObject({ limit: 1, enforced: true });
    expect(activeEval.quotas.membersPerWorkspace).toMatchObject({ limit: 3, enforced: true });
    expect(activeEval.billing.checkoutAvailable).toBe(false);

    // Exact boundary / after end -> expired
    expect(
      evaluateTrialState(
        {
          planTier: 'basic_hosted_trial',
          trialStart: '2026-12-01T00:00:00.000Z',
          trialEnd: '2026-12-15T00:00:00.000Z',
        },
        flags,
        new Date('2026-12-15T00:00:00.000Z'),
      ),
    ).toMatchObject({
      applicable: true,
      trialStatus: 'expired',
      daysRemaining: 0,
      isExpired: true,
    });
  });

  it('models paid_hosted without live charges, pricing amounts, or checkout when explicitly enabled', () => {
    const evaluation = service.getCurrentEntitlements({
      env: {
        REXORA_EDITION_MODE: 'hosted',
        REXORA_HOSTED_INFRA_ENABLED: 'true',
        REXORA_PAID_PLANS_ENABLED: 'true',
      },
      workspaceTrial: { planTier: 'paid_hosted' },
    });

    expect(evaluation.activePlan).toBe('paid_hosted');
    expect(evaluation.edition).toBe('hosted');
    expect(evaluation.entitlements.managedHosting).toBe(true);
    expect(evaluation.entitlements.managedStorage).toBe(true);
    expect(evaluation.entitlements.managedDatabase).toBe(true);
    expect(evaluation.trial.trialStatus).toBe('not_applicable');
    expect(evaluation.billing.checkoutAvailable).toBe(false);
    expect(evaluation.billing.liveChargesEnabled).toBe(false);

    const catalog = service.listPlans({
      env: {
        REXORA_EDITION_MODE: 'hosted',
        REXORA_HOSTED_INFRA_ENABLED: 'true',
        REXORA_PAID_PLANS_ENABLED: 'true',
      },
    });
    const paidPlan = catalog.plans.find((p) => p.id === 'paid_hosted');
    expect(paidPlan?.pricing.amount).toBeNull();
    expect(paidPlan?.pricing.checkoutAvailable).toBe(false);
    expect(paidPlan?.available).toBe(false);
  });

  it('clamps REXORA_DEFAULT_TRIAL_DAYS safely for catalog metadata', () => {
    const clampedHigh = service.listPlans({ env: { REXORA_DEFAULT_TRIAL_DAYS: '365' } });
    expect(
      clampedHigh.plans.find((p) => p.id === 'basic_hosted_trial')?.defaultTrialDurationDays,
    ).toBe(90);

    const fallbackInvalid = service.listPlans({ env: { REXORA_DEFAULT_TRIAL_DAYS: 'invalid' } });
    expect(
      fallbackInvalid.plans.find((p) => p.id === 'basic_hosted_trial')?.defaultTrialDurationDays,
    ).toBe(14);
  });

  it('exposes accurate hasEntitlement and getQuota helpers', () => {
    expect(service.hasEntitlement('teamApprovals', { env: {} })).toBe(true);
    expect(service.hasEntitlement('managedHosting', { env: {} })).toBe(false);
    expect(service.getQuota('connectedChannels', { env: {} })).toMatchObject({
      limit: null,
      enforced: false,
    });
  });

  it('lists free_self_hosted active and future tiers flagged available: false by default', () => {
    const catalog = service.listPlans({ env: {} });
    expect(catalog.plans.map((p) => p.id)).toEqual([
      'free_self_hosted',
      'basic_hosted_trial',
      'paid_hosted',
    ]);

    const free = catalog.plans[0];
    const trial = catalog.plans[1];
    const paid = catalog.plans[2];

    expect(free).toMatchObject({ status: 'active', available: true });
    expect(trial).toMatchObject({ status: 'planned_inactive', available: false });
    expect(paid).toMatchObject({ status: 'planned_inactive', available: false });
    expect(catalog.billing.checkoutAvailable).toBe(false);
  });
});

describe('Entitlements HTTP Routes (/api/v1/entitlements)', () => {
  const app = buildTestApp();
  const originalEnv = { ...process.env };

  afterEach(() => {
    for (const key of [
      'REXORA_EDITION_MODE',
      'REXORA_HOSTED_INFRA_ENABLED',
      'REXORA_HOSTED_TRIAL_ENABLED',
      'REXORA_PAID_PLANS_ENABLED',
      'REXORA_DEFAULT_TRIAL_DAYS',
    ]) {
      if (originalEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = originalEnv[key];
      }
    }
  });

  it('GET / returns 200 with free_self_hosted status, no-store header, and zero secrets', async () => {
    delete process.env.REXORA_HOSTED_INFRA_ENABLED;
    delete process.env.REXORA_HOSTED_TRIAL_ENABLED;
    delete process.env.REXORA_PAID_PLANS_ENABLED;

    const res = await request(app).get('/api/v1/entitlements');

    expect(res.status).toBe(200);
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.body.data.edition).toBe('self_hosted');
    expect(res.body.data.activePlan).toBe('free_self_hosted');
    expect(res.body.data.trial.trialStatus).toBe('disabled');
    expect(res.body.data.trial.daysRemaining).toBeNull();
    expect(res.body.data.billing.paymentRequired).toBe(false);
    expect(res.body.data.billing.checkoutAvailable).toBe(false);
    expect(res.body.data.responsibilities.server).toBe('user');
    expect(JSON.stringify(res.body)).not.toMatch(/SUPABASE_SERVICE_ROLE_KEY|TOKEN_ENCRYPTION_KEY/i);
  });

  it('ignores query param spoofing attempts on GET /', async () => {
    delete process.env.REXORA_HOSTED_INFRA_ENABLED;

    const res = await request(app).get(
      '/api/v1/entitlements?planTier=paid_hosted&hostedInfrastructureEnabled=true',
    );

    expect(res.status).toBe(200);
    expect(res.body.data.activePlan).toBe('free_self_hosted');
    expect(res.body.data.edition).toBe('self_hosted');
    expect(res.body.data.featureFlags.hostedInfrastructureEnabled).toBe(false);
  });

  it('GET /plans returns free_self_hosted active and future tiers marked available: false', async () => {
    delete process.env.REXORA_HOSTED_INFRA_ENABLED;

    const res = await request(app).get('/api/v1/entitlements/plans');

    expect(res.status).toBe(200);
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.body.data.activePlan).toBe('free_self_hosted');
    expect(res.body.data.billing.checkoutAvailable).toBe(false);
    expect(res.body.data.plans).toHaveLength(3);
    expect(res.body.data.plans[0]).toMatchObject({ id: 'free_self_hosted', available: true });
    expect(res.body.data.plans[1]).toMatchObject({ id: 'basic_hosted_trial', available: false });
    expect(res.body.data.plans[2]).toMatchObject({ id: 'paid_hosted', available: false });
  });

  it('rejects mutating billing requests with RFC 7807 404 (read-only router)', async () => {
    const res = await request(app).post('/api/v1/entitlements/checkout').send({ plan: 'paid_hosted' });

    expect(res.status).toBe(404);
    expect(res.headers['content-type']).toContain('application/problem+json');
  });
});
