# Rexora — Plan & Entitlements Architecture

**Date:** 2026-12-27  
**Implementation Files:**
- Service: [entitlementsService.ts](file:///c:/Users/Yuvraj/Desktop/Project/Rexora/server/src/services/entitlementsService.ts)
- Routes (read-only, awaiting mount): [entitlementsRoutes.ts](file:///c:/Users/Yuvraj/Desktop/Project/Rexora/server/src/routes/entitlementsRoutes.ts)
- Tests: [entitlements.test.ts](file:///c:/Users/Yuvraj/Desktop/Project/Rexora/server/src/__tests__/entitlements.test.ts)

---

## 1. Commercial Model & Guiding Honesty Rules

Rexora operates **honestly** — it never mimics SaaS urgency or paywalls for infrastructure that is not running:

| Tier ID | Name | Current Status | Available Today? | Who Owns Infra & Keys? |
| :--- | :--- | :--- | :--- | :--- |
| **`free_self_hosted`** | Free Self-Hosted | **`active`** (default) | **`true`** | **User** (server, DB, media storage, social OAuth apps, optional AI keys) |
| **`basic_hosted_trial`** | Basic Hosted Trial | **`planned_inactive`** | **`false`** | Future Rexora-managed hosting (not provisioned yet) |
| **`paid_hosted`** | Paid Hosted | **`planned_inactive`** | **`false`** | Future Rexora-managed hosting (not offered yet) |

### Non-Negotiable Honesty Rules
1. **No fake limits in Free Self-Hosted mode:** Every quota returns `limit: null` and `enforced: false`. Operational caps come solely from the user's own hosting, database, storage, and third-party API quotas.
2. **No fake trial countdowns:** `trialStatus` is `'disabled'`, `trialStart`, `trialEnd`, and `daysRemaining` are `null`, and `isExpired` is `false` whenever hosted infrastructure or trial flags are disabled. Even a pre-start window returns `trialStatus: 'not_started'` with `daysRemaining: null`.
3. **No fake payment prompts or checkout routes:** `billing.paymentRequired`, `billing.checkoutAvailable`, `billing.upgradePromptEnabled`, and `billing.liveChargesEnabled` are strictly `false`; `paymentProcessor` is `null`. No Stripe SDK, card form, or `POST /checkout` route exists.
4. **No client-side spoofing:** `GET /api/v1/entitlements` ignores query params and request headers completely; edition and feature flags derive exclusively from server-side environment config.
5. **No fabricated prices:** `paid_hosted.pricing.amount` is `null` until managed hosting pricing is actually decided and launched.
6. **Zero secret exposure:** Responses contain non-secret boolean flags, quota specs, and responsibility text only — never env keys, tokens, or tenant data.

---

## 2. Environment Feature Flags & Double-Lock Invariant

| Env Variable | Type | Default | Purpose |
| :--- | :--- | :--- | :--- |
| `REXORA_EDITION_MODE` | `'self_hosted' \| 'hosted'` | `'self_hosted'` | Operator mode selector. Ignored unless `REXORA_HOSTED_INFRA_ENABLED=true`. |
| `REXORA_HOSTED_INFRA_ENABLED` | `'true' \| 'false'` | `false` | Master lock confirming managed hosting, DB, and storage actually exist on this deployment. |
| `REXORA_HOSTED_TRIAL_ENABLED` | `'true' \| 'false'` | `false` | Unlocks `basic_hosted_trial` state evaluation **only when** `REXORA_HOSTED_INFRA_ENABLED=true`. |
| `REXORA_PAID_PLANS_ENABLED` | `'true' \| 'false'` | `false` | Unlocks `paid_hosted` evaluation **only when** `REXORA_HOSTED_INFRA_ENABLED=true`. Never enables billing checkout. |
| `REXORA_DEFAULT_TRIAL_DAYS` | Integer (`1..90`) | `14` | Catalog metadata for the future trial tier only; clamped safely; invalid values fall back to `14`. |

**Double-lock invariant (`resolveFeatureFlags()`):** Neither `hostedTrialEnabled` nor `paidPlansEnabled` can evaluate to `true` unless `hostedInfrastructureEnabled === true`. Additionally, `billingCheckoutEnabled` is typed as literal `false` at compile time and runtime.

Even when hosted flags are turned on for internal staging, `GET /plans` keeps `basic_hosted_trial.available: false` and `paid_hosted.available: false` until automated provisioning and real billing exist.

---

## 3. Core Data Structures

- **`PlanTierId`:** `'free_self_hosted' | 'basic_hosted_trial' | 'paid_hosted'`
- **`EditionMode`:** `'self_hosted' | 'hosted'`
- **`TrialStatus`:** `'not_applicable' | 'not_started' | 'active' | 'expired' | 'disabled'`
- **`EntitlementKey`:** `multiWorkspace`, `teamApprovals`, `contentCalendar`, `socialPublishing`, `analytics`, `creativeStudioLocal`, `byoApiKeys`, `byoAiEndpoint`, `managedHosting`, `managedStorage`, `managedDatabase`, `prioritySupport`, `ssoEnterprise`
- **`QuotaKey`:** `workspaces`, `membersPerWorkspace`, `connectedChannels`, `scheduledPostsPerMonth`, `storageBytes`, `aiRequestsPerMonth`
- **`TrialState`:**
  - `applicable: boolean`
  - `trialStatus: TrialStatus`
  - `trialStart: string | null` (ISO-8601)
  - `trialEnd: string | null` (ISO-8601)
  - `daysRemaining: number | null` (`Math.ceil((end - now) / 86_400_000)` **only** while `start <= now < end`, `0` when expired, `null` otherwise)
  - `isExpired: boolean`
  - `reason: string`
- **`HostingResponsibilities`:** Explicit `'user' | 'rexora_managed'` ownership for `server`, `database`, `mediaStorage`, `socialOAuthKeys`, and `aiProviderKeys`, plus human-readable `summary` and `notes`.
- **`WorkspaceTrialRecord`:** Pure optional input contract (`{ planTier, trialStart?, trialEnd? }`) allowing future DB-backed hosted evaluation without coupling the service to any payment SDK or database table today.

---

## 4. Candidate Quotas (Inactive Future Reference Only)

| Quota | `free_self_hosted` (Active) | `basic_hosted_trial` (Planned Inactive) | `paid_hosted` (Planned Inactive) |
| :--- | :--- | :--- | :--- |
| Workspaces | `null` (not enforced) | `1` (candidate) | `null` (TBD before launch) |
| Members / workspace | `null` (not enforced) | `3` (candidate) | `null` (TBD before launch) |
| Connected channels | `null` (not enforced) | `3` (candidate) | `null` (TBD before launch) |
| Scheduled posts / month | `null` (not enforced) | `50` (candidate) | `null` (TBD before launch) |
| Managed storage | `null` (not enforced) | `5 GB` (candidate) | `null` (TBD before launch) |
| AI requests / month | `null` (not enforced) | `100` (candidate) | `null` (TBD before launch) |

---

## 5. HTTP API Contract (Read-Only)

Mount snippet for [v1Router.ts](file:///c:/Users/Yuvraj/Desktop/Project/Rexora/server/src/routes/v1Router.ts):

```ts
import { entitlementsRoutes } from './entitlementsRoutes.js';

v1Router.use('/entitlements', entitlementsRoutes);
```

- **`GET /api/v1/entitlements`** (`Cache-Control: no-store`, public non-sensitive read)
  - Returns `{ data: EntitlementEvaluation }` with `edition`, `activePlan`, `featureFlags`, `entitlements`, `quotas`, `trial`, `billing`, `responsibilities`, and honest `notices`.
- **`GET /api/v1/entitlements/plans`** (`Cache-Control: no-store`, public non-sensitive read)
  - Returns `{ data: PlanCatalogResponse }` with `free_self_hosted` (`available: true`, `status: 'active'`) and `basic_hosted_trial` / `paid_hosted` (`available: false`, `status: 'planned_inactive'`).
- Any mutating request (e.g., `POST /api/v1/entitlements/checkout`) returns RFC 7807 `404 Not Found`.

---

## 6. Future Hosted Trial Schema (`PROPOSAL — NOT MIGRATED`)

Do **not** create this migration until managed hosted infrastructure and billing are approved as a separate milestone. Follows `PROJECT_RULES.md` §2.3 (`snake_case`, `UUID`, explicit FK delete rule, RLS enabled):

```sql
CREATE TABLE public.workspace_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL UNIQUE REFERENCES public.workspaces(id) ON DELETE CASCADE,
  plan_tier TEXT NOT NULL DEFAULT 'free_self_hosted'
    CHECK (plan_tier IN ('free_self_hosted', 'basic_hosted_trial', 'paid_hosted')),
  trial_start TIMESTAMPTZ,
  trial_end TIMESTAMPTZ,
  external_customer_id TEXT,
  external_subscription_id TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT workspace_subscriptions_trial_window_valid
    CHECK (trial_end IS NULL OR trial_start IS NULL OR trial_end > trial_start)
);

ALTER TABLE public.workspace_subscriptions ENABLE ROW LEVEL SECURITY;

-- Workspace members can read their own subscription status; writes are service-role only.
CREATE POLICY workspace_subscriptions_select_member
  ON public.workspace_subscriptions
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.workspace_members m
      WHERE m.workspace_id = workspace_subscriptions.workspace_id
        AND m.user_id = auth.uid()
        AND m.status = 'approved'
    )
  );
```

When implemented later, backend code should map `workspace_subscriptions` rows into `WorkspaceTrialRecord` and pass them into `entitlementsService.getCurrentEntitlements({ workspaceTrial })` on authenticated workspace endpoints while leaving `GET /api/v1/entitlements` unspoofable.

---

## 7. Verification Scope

- Covered by `server/src/__tests__/entitlements.test.ts` (unit + route tests mounted on an isolated Express app with the real `errorHandler`).
- **Not yet wired:** `server/src/routes/v1Router.ts` mount is intentionally deferred to the coordinator to avoid concurrent merge conflicts with `@storage-integrations`.
- **Not built (by design):** database migration for `workspace_subscriptions`, Stripe/payment SDK, hosted checkout UI, automated trial provisioning.
