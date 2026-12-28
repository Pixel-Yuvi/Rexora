export type PlanTierId = 'free_self_hosted' | 'basic_hosted_trial' | 'paid_hosted';

export type EditionMode = 'self_hosted' | 'hosted';

export type TrialStatus = 'not_applicable' | 'not_started' | 'active' | 'expired' | 'disabled';

export type QuotaKey =
  | 'workspaces'
  | 'membersPerWorkspace'
  | 'connectedChannels'
  | 'scheduledPostsPerMonth'
  | 'storageBytes'
  | 'aiRequestsPerMonth';

export type EntitlementKey =
  | 'multiWorkspace'
  | 'teamApprovals'
  | 'contentCalendar'
  | 'socialPublishing'
  | 'analytics'
  | 'creativeStudioLocal'
  | 'byoApiKeys'
  | 'byoAiEndpoint'
  | 'managedHosting'
  | 'managedStorage'
  | 'managedDatabase'
  | 'prioritySupport'
  | 'ssoEnterprise';

export type PlanEntitlements = Record<EntitlementKey, boolean>;

export interface ResourceQuota {
  /** null means Rexora does not impose an artificial limit on this resource. */
  limit: number | null;
  unit:
    | 'workspaces'
    | 'members_per_workspace'
    | 'connected_channels'
    | 'scheduled_posts_per_month'
    | 'storage_bytes'
    | 'ai_requests_per_month';
  enforced: boolean;
  note: string;
}

export type PlanQuotas = Record<QuotaKey, ResourceQuota>;

export interface EntitlementFeatureFlags {
  /** True only when this deployment runs Rexora-managed hosting infrastructure. */
  hostedInfrastructureEnabled: boolean;
  /** True only when hosted trial evaluation is explicitly enabled by operators. */
  hostedTrialEnabled: boolean;
  /** True only when future paid hosted tier visibility is explicitly enabled. */
  paidPlansEnabled: boolean;
  /** Strictly false until a real payment processor is integrated and audited. */
  billingCheckoutEnabled: false;
}

export interface TrialState {
  applicable: boolean;
  trialStatus: TrialStatus;
  trialStart: string | null;
  trialEnd: string | null;
  /** Never fabricated: null whenever trial is disabled, not applicable, or not started. */
  daysRemaining: number | null;
  isExpired: boolean;
  reason: string;
}

export interface HostingResponsibilities {
  server: 'user' | 'rexora_managed';
  database: 'user' | 'rexora_managed';
  mediaStorage: 'user' | 'rexora_managed';
  socialOAuthKeys: 'user' | 'rexora_managed';
  aiProviderKeys: 'user' | 'rexora_managed';
  summary: string;
  notes: string[];
}

export interface PlanPricingInfo {
  model: 'free' | 'future_trial' | 'future_subscription';
  amount: number | null;
  currency: string | null;
  interval: 'month' | 'year' | null;
  checkoutAvailable: false;
  note: string;
}

export interface PlanDefinition {
  id: PlanTierId;
  name: string;
  tagline: string;
  edition: EditionMode;
  status: 'active' | 'planned_inactive';
  available: boolean;
  availabilityReason: string;
  defaultTrialDurationDays: number | null;
  pricing: PlanPricingInfo;
  entitlements: PlanEntitlements;
  quotas: PlanQuotas;
  responsibilities: HostingResponsibilities;
}

/**
 * Optional persisted trial metadata supplied by future hosted infrastructure.
 * Never synthesized in self-hosted mode.
 */
export interface WorkspaceTrialRecord {
  planTier: PlanTierId;
  trialStart?: string | null;
  trialEnd?: string | null;
}

export interface EntitlementEvaluation {
  edition: EditionMode;
  activePlan: PlanTierId;
  featureFlags: EntitlementFeatureFlags;
  entitlements: PlanEntitlements;
  quotas: PlanQuotas;
  trial: TrialState;
  billing: {
    paymentRequired: false;
    checkoutAvailable: false;
    upgradePromptEnabled: false;
    liveChargesEnabled: false;
    paymentProcessor: null;
  };
  responsibilities: HostingResponsibilities;
  notices: string[];
}

export interface PlanCatalogResponse {
  edition: EditionMode;
  activePlan: PlanTierId;
  featureFlags: EntitlementFeatureFlags;
  billing: {
    checkoutAvailable: false;
    liveChargesEnabled: false;
    paymentProcessor: null;
  };
  plans: PlanDefinition[];
}

export interface EntitlementOptions {
  workspaceTrial?: WorkspaceTrialRecord | null;
  env?: NodeJS.ProcessEnv;
  now?: Date;
}

const DEFAULT_TRIAL_DAYS = 14;
const MIN_TRIAL_DAYS = 1;
const MAX_TRIAL_DAYS = 90;
const MS_PER_DAY = 86_400_000;

function parseBooleanFlag(raw: string | undefined): boolean {
  return raw?.trim().toLowerCase() === 'true';
}

function parseTrialDurationDays(raw: string | undefined): number {
  if (!raw || !raw.trim()) return DEFAULT_TRIAL_DAYS;
  const parsed = Number.parseInt(raw.trim(), 10);
  if (!Number.isFinite(parsed) || parsed < MIN_TRIAL_DAYS) return DEFAULT_TRIAL_DAYS;
  return Math.min(parsed, MAX_TRIAL_DAYS);
}

function parseIsoTimestamp(raw: string | null | undefined): { iso: string; ms: number } | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const ms = Date.parse(trimmed);
  if (Number.isNaN(ms)) return null;
  return { iso: new Date(ms).toISOString(), ms };
}

export function resolveFeatureFlags(sourceEnv: NodeJS.ProcessEnv = process.env): EntitlementFeatureFlags {
  const hostedInfrastructureEnabled = parseBooleanFlag(sourceEnv.REXORA_HOSTED_INFRA_ENABLED);
  // Double-lock invariant: trial and paid tier flags cannot activate without hosted infrastructure.
  const hostedTrialEnabled =
    hostedInfrastructureEnabled && parseBooleanFlag(sourceEnv.REXORA_HOSTED_TRIAL_ENABLED);
  const paidPlansEnabled =
    hostedInfrastructureEnabled && parseBooleanFlag(sourceEnv.REXORA_PAID_PLANS_ENABLED);

  return {
    hostedInfrastructureEnabled,
    hostedTrialEnabled,
    paidPlansEnabled,
    billingCheckoutEnabled: false,
  };
}

const SELF_HOSTED_RESPONSIBILITIES: HostingResponsibilities = {
  server: 'user',
  database: 'user',
  mediaStorage: 'user',
  socialOAuthKeys: 'user',
  aiProviderKeys: 'user',
  summary: 'You operate and own your server, database, storage, social OAuth apps, and optional AI keys.',
  notes: [
    'Rexora imposes no artificial seat, post, or workspace paywalls in Free Self-Hosted mode.',
    'Infrastructure, storage, bandwidth, and third-party API quotas are determined by your own hosting and provider accounts.',
    'No payment processor is connected and no subscription charges exist in this edition.',
  ],
};

const HOSTED_RESPONSIBILITIES: HostingResponsibilities = {
  server: 'rexora_managed',
  database: 'rexora_managed',
  mediaStorage: 'rexora_managed',
  socialOAuthKeys: 'rexora_managed',
  aiProviderKeys: 'rexora_managed',
  summary: 'Future managed hosting model where Rexora would operate infrastructure, storage, and managed quotas.',
  notes: [
    'Managed hosting infrastructure is not provisioned on this deployment unless explicitly enabled by operators.',
    'Live subscription billing and checkout are not implemented yet.',
  ],
};

const SELF_HOSTED_QUOTAS: PlanQuotas = {
  workspaces: {
    limit: null,
    unit: 'workspaces',
    enforced: false,
    note: 'No Rexora cap; limited only by your database resources.',
  },
  membersPerWorkspace: {
    limit: null,
    unit: 'members_per_workspace',
    enforced: false,
    note: 'No Rexora seat cap in self-hosted mode.',
  },
  connectedChannels: {
    limit: null,
    unit: 'connected_channels',
    enforced: false,
    note: 'No Rexora cap; governed by your own OAuth apps and platform API quotas.',
  },
  scheduledPostsPerMonth: {
    limit: null,
    unit: 'scheduled_posts_per_month',
    enforced: false,
    note: 'No Rexora cap; governed by your scheduler worker and platform rate limits.',
  },
  storageBytes: {
    limit: null,
    unit: 'storage_bytes',
    enforced: false,
    note: 'No Rexora cap; governed by your configured database, disk, or storage provider.',
  },
  aiRequestsPerMonth: {
    limit: null,
    unit: 'ai_requests_per_month',
    enforced: false,
    note: 'No Rexora AI cap; optional AI calls use your own configured endpoint or local fallback.',
  },
};

const BASIC_HOSTED_TRIAL_QUOTAS: PlanQuotas = {
  workspaces: {
    limit: 1,
    unit: 'workspaces',
    enforced: true,
    note: 'Candidate trial quota for future managed hosting only (inactive).',
  },
  membersPerWorkspace: {
    limit: 3,
    unit: 'members_per_workspace',
    enforced: true,
    note: 'Candidate trial seat quota for future managed hosting only (inactive).',
  },
  connectedChannels: {
    limit: 3,
    unit: 'connected_channels',
    enforced: true,
    note: 'Candidate trial channel quota for future managed hosting only (inactive).',
  },
  scheduledPostsPerMonth: {
    limit: 50,
    unit: 'scheduled_posts_per_month',
    enforced: true,
    note: 'Candidate monthly scheduling quota for future managed hosting only (inactive).',
  },
  storageBytes: {
    limit: 5 * 1024 * 1024 * 1024,
    unit: 'storage_bytes',
    enforced: true,
    note: 'Candidate 5 GB managed storage quota for future trial tier only (inactive).',
  },
  aiRequestsPerMonth: {
    limit: 100,
    unit: 'ai_requests_per_month',
    enforced: true,
    note: 'Candidate monthly AI request quota for future trial tier only (inactive).',
  },
};

const PAID_HOSTED_QUOTAS: PlanQuotas = {
  workspaces: {
    limit: null,
    unit: 'workspaces',
    enforced: false,
    note: 'Extensible candidate entitlement for future managed team tiers (inactive).',
  },
  membersPerWorkspace: {
    limit: null,
    unit: 'members_per_workspace',
    enforced: false,
    note: 'Extensible candidate seat entitlement for future managed team tiers (inactive).',
  },
  connectedChannels: {
    limit: null,
    unit: 'connected_channels',
    enforced: false,
    note: 'Extensible candidate channel entitlement for future managed tiers (inactive).',
  },
  scheduledPostsPerMonth: {
    limit: null,
    unit: 'scheduled_posts_per_month',
    enforced: false,
    note: 'Extensible candidate scheduling entitlement for future managed tiers (inactive).',
  },
  storageBytes: {
    limit: null,
    unit: 'storage_bytes',
    enforced: false,
    note: 'Extensible candidate managed storage allocation to be finalized before launch.',
  },
  aiRequestsPerMonth: {
    limit: null,
    unit: 'ai_requests_per_month',
    enforced: false,
    note: 'Extensible candidate AI allowance to be finalized before launch.',
  },
};

const SELF_HOSTED_ENTITLEMENTS: PlanEntitlements = {
  multiWorkspace: true,
  teamApprovals: true,
  contentCalendar: true,
  socialPublishing: true,
  analytics: true,
  creativeStudioLocal: true,
  byoApiKeys: true,
  byoAiEndpoint: true,
  managedHosting: false,
  managedStorage: false,
  managedDatabase: false,
  prioritySupport: false,
  ssoEnterprise: false,
};

const BASIC_HOSTED_TRIAL_ENTITLEMENTS: PlanEntitlements = {
  multiWorkspace: false,
  teamApprovals: true,
  contentCalendar: true,
  socialPublishing: true,
  analytics: true,
  creativeStudioLocal: true,
  byoApiKeys: true,
  byoAiEndpoint: true,
  managedHosting: true,
  managedStorage: true,
  managedDatabase: true,
  prioritySupport: false,
  ssoEnterprise: false,
};

const PAID_HOSTED_ENTITLEMENTS: PlanEntitlements = {
  multiWorkspace: true,
  teamApprovals: true,
  contentCalendar: true,
  socialPublishing: true,
  analytics: true,
  creativeStudioLocal: true,
  byoApiKeys: true,
  byoAiEndpoint: true,
  managedHosting: true,
  managedStorage: true,
  managedDatabase: true,
  prioritySupport: true,
  ssoEnterprise: true,
};

function buildPlanCatalog(
  flags: EntitlementFeatureFlags,
  trialDurationDays: number,
): Record<PlanTierId, PlanDefinition> {
  return {
    free_self_hosted: {
      id: 'free_self_hosted',
      name: 'Free Self-Hosted',
      tagline: 'Run Rexora on your own infrastructure with full product features and zero license fees.',
      edition: 'self_hosted',
      status: 'active',
      available: true,
      availabilityReason: 'Active default edition on this server.',
      defaultTrialDurationDays: null,
      pricing: {
        model: 'free',
        amount: 0,
        currency: 'USD',
        interval: null,
        checkoutAvailable: false,
        note: 'Free software edition. Hosting, database, storage, and external API costs are yours.',
      },
      entitlements: { ...SELF_HOSTED_ENTITLEMENTS },
      quotas: structuredClone(SELF_HOSTED_QUOTAS),
      responsibilities: {
        ...SELF_HOSTED_RESPONSIBILITIES,
        notes: [...SELF_HOSTED_RESPONSIBILITIES.notes],
      },
    },
    basic_hosted_trial: {
      id: 'basic_hosted_trial',
      name: 'Basic Hosted Trial',
      tagline: 'Future time-limited evaluation on Rexora-managed infrastructure (not active yet).',
      edition: 'hosted',
      status: 'planned_inactive',
      available: false,
      availabilityReason: flags.hostedTrialEnabled
        ? 'Modeled behind operator flags only; automated trial provisioning and hosted checkout are not launched yet.'
        : 'Hosted infrastructure is disabled on this deployment. No trial countdown is active.',
      defaultTrialDurationDays: trialDurationDays,
      pricing: {
        model: 'future_trial',
        amount: 0,
        currency: 'USD',
        interval: null,
        checkoutAvailable: false,
        note: 'Planned future evaluation tier. Never activates automatically in self-hosted mode.',
      },
      entitlements: { ...BASIC_HOSTED_TRIAL_ENTITLEMENTS },
      quotas: structuredClone(BASIC_HOSTED_TRIAL_QUOTAS),
      responsibilities: {
        ...HOSTED_RESPONSIBILITIES,
        notes: [...HOSTED_RESPONSIBILITIES.notes],
      },
    },
    paid_hosted: {
      id: 'paid_hosted',
      name: 'Paid Hosted',
      tagline: 'Future managed hosting, storage, teams, and multi-workspace tier (not offered yet).',
      edition: 'hosted',
      status: 'planned_inactive',
      available: false,
      availabilityReason: flags.paidPlansEnabled
        ? 'Modeled behind operator flags only; live billing, pricing, and Stripe checkout are not implemented yet.'
        : 'Managed paid hosting is not offered on this deployment. No charges or payment prompts exist.',
      defaultTrialDurationDays: null,
      pricing: {
        model: 'future_subscription',
        amount: null,
        currency: null,
        interval: null,
        checkoutAvailable: false,
        note: 'Pricing is intentionally unset until managed hosting infrastructure and billing are launched.',
      },
      entitlements: { ...PAID_HOSTED_ENTITLEMENTS },
      quotas: structuredClone(PAID_HOSTED_QUOTAS),
      responsibilities: {
        ...HOSTED_RESPONSIBILITIES,
        notes: [...HOSTED_RESPONSIBILITIES.notes],
      },
    },
  };
}

export function evaluateTrialState(
  record: WorkspaceTrialRecord | null | undefined,
  flags: EntitlementFeatureFlags,
  now: Date = new Date(),
): TrialState {
  if (record?.planTier === 'paid_hosted') {
    return {
      applicable: false,
      trialStatus: 'not_applicable',
      trialStart: null,
      trialEnd: null,
      daysRemaining: null,
      isExpired: false,
      reason: 'Current plan is not a hosted trial.',
    };
  }

  if (!flags.hostedInfrastructureEnabled || !flags.hostedTrialEnabled) {
    return {
      applicable: false,
      trialStatus: 'disabled',
      trialStart: null,
      trialEnd: null,
      daysRemaining: null,
      isExpired: false,
      reason: 'Hosted trial infrastructure is disabled; no trial is active or counting down.',
    };
  }

  if (!record || record.planTier !== 'basic_hosted_trial') {
    return {
      applicable: false,
      trialStatus: 'not_applicable',
      trialStart: null,
      trialEnd: null,
      daysRemaining: null,
      isExpired: false,
      reason: 'Current plan is not a hosted trial.',
    };
  }

  const start = parseIsoTimestamp(record.trialStart);
  const end = parseIsoTimestamp(record.trialEnd);
  if (!start || !end || end.ms <= start.ms) {
    return {
      applicable: true,
      trialStatus: 'not_started',
      trialStart: null,
      trialEnd: null,
      daysRemaining: null,
      isExpired: false,
      reason: 'Trial window has no valid start and end timestamps yet.',
    };
  }

  const nowMs = now.getTime();
  if (nowMs < start.ms) {
    return {
      applicable: true,
      trialStatus: 'not_started',
      trialStart: start.iso,
      trialEnd: end.iso,
      daysRemaining: null,
      isExpired: false,
      reason: 'Trial window is scheduled for a future start timestamp.',
    };
  }

  if (nowMs >= end.ms) {
    return {
      applicable: true,
      trialStatus: 'expired',
      trialStart: start.iso,
      trialEnd: end.iso,
      daysRemaining: 0,
      isExpired: true,
      reason: 'Hosted trial period has ended.',
    };
  }

  return {
    applicable: true,
    trialStatus: 'active',
    trialStart: start.iso,
    trialEnd: end.iso,
    daysRemaining: Math.ceil((end.ms - nowMs) / MS_PER_DAY),
    isExpired: false,
    reason: 'Hosted trial period is currently active.',
  };
}

export class EntitlementsService {
  public getFeatureFlags(sourceEnv: NodeJS.ProcessEnv = process.env): EntitlementFeatureFlags {
    return resolveFeatureFlags(sourceEnv);
  }

  public getCurrentEntitlements(options: EntitlementOptions = {}): EntitlementEvaluation {
    const sourceEnv = options.env ?? process.env;
    const now = options.now ?? new Date();
    const flags = resolveFeatureFlags(sourceEnv);
    const trialDurationDays = parseTrialDurationDays(sourceEnv.REXORA_DEFAULT_TRIAL_DAYS);
    const catalog = buildPlanCatalog(flags, trialDurationDays);

    let activePlan: PlanTierId = 'free_self_hosted';
    const requestedTier = options.workspaceTrial?.planTier;
    const editionModeRequested = sourceEnv.REXORA_EDITION_MODE?.trim().toLowerCase() === 'hosted';

    if (flags.hostedInfrastructureEnabled && editionModeRequested) {
      if (requestedTier === 'paid_hosted' && flags.paidPlansEnabled) {
        activePlan = 'paid_hosted';
      } else if (requestedTier === 'basic_hosted_trial' && flags.hostedTrialEnabled) {
        activePlan = 'basic_hosted_trial';
      }
    }

    const plan = catalog[activePlan];
    const effectiveTrialRecord: WorkspaceTrialRecord | null =
      activePlan === 'basic_hosted_trial'
        ? (options.workspaceTrial ?? null)
        : activePlan === 'paid_hosted'
          ? { planTier: 'paid_hosted' }
          : null;
    const trial = evaluateTrialState(effectiveTrialRecord, flags, now);

    const notices: string[] = [
      activePlan === 'free_self_hosted'
        ? 'Active edition: Free Self-Hosted. No artificial seat, post, or countdown limits apply.'
        : `Active modeled hosted tier: ${plan.name}. No live payment processor is connected.`,
      'Live social publishing transport is currently implemented for YouTube only; Instagram, Facebook, TikTok, X, LinkedIn, and Twitch return HTTP 501 until provider transports are wired.',
      'No payment checkout, card collection, or Stripe integration is enabled in this build.',
    ];

    return {
      edition: plan.edition,
      activePlan,
      featureFlags: flags,
      entitlements: { ...plan.entitlements },
      quotas: structuredClone(plan.quotas),
      trial,
      billing: {
        paymentRequired: false,
        checkoutAvailable: false,
        upgradePromptEnabled: false,
        liveChargesEnabled: false,
        paymentProcessor: null,
      },
      responsibilities: {
        ...plan.responsibilities,
        notes: [...plan.responsibilities.notes],
      },
      notices,
    };
  }

  public listPlans(options: Pick<EntitlementOptions, 'env'> = {}): PlanCatalogResponse {
    const sourceEnv = options.env ?? process.env;
    const flags = resolveFeatureFlags(sourceEnv);
    const trialDurationDays = parseTrialDurationDays(sourceEnv.REXORA_DEFAULT_TRIAL_DAYS);
    const catalog = buildPlanCatalog(flags, trialDurationDays);
    const current = this.getCurrentEntitlements({ env: sourceEnv });

    return {
      edition: current.edition,
      activePlan: current.activePlan,
      featureFlags: flags,
      billing: {
        checkoutAvailable: false,
        liveChargesEnabled: false,
        paymentProcessor: null,
      },
      plans: [catalog.free_self_hosted, catalog.basic_hosted_trial, catalog.paid_hosted],
    };
  }

  public hasEntitlement(key: EntitlementKey, options: EntitlementOptions = {}): boolean {
    return this.getCurrentEntitlements(options).entitlements[key];
  }

  public getQuota(key: QuotaKey, options: EntitlementOptions = {}): ResourceQuota {
    return this.getCurrentEntitlements(options).quotas[key];
  }
}

export const entitlementsService = new EntitlementsService();
