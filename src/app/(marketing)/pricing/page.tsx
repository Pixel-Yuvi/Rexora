import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Check, Minus } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'Free Self-Hosted edition active today. Open the live sample workspace or run Rexora on your own infrastructure with zero artificial limits.',
};

type EditionStatus = 'active' | 'planned';

interface EditionColumn {
  id: 'free_self_hosted' | 'basic_hosted_trial' | 'paid_hosted';
  name: string;
  status: EditionStatus;
  statusLabel: string;
  price: string;
  priceMeta: string;
  summary: string;
  points: string[];
  ctaLabel: string;
  ctaHref?: string;
  disabled?: boolean;
}

const EDITIONS: EditionColumn[] = [
  {
    id: 'free_self_hosted',
    name: 'Free Self-Hosted',
    status: 'active',
    statusLabel: 'Active',
    price: '₹0',
    priceMeta: 'your infrastructure',
    summary:
      'You provide your own server, PostgreSQL database, media storage, and official platform OAuth/AI keys.',
    points: [
      'Full calendar, composer, approvals, and local video clipping',
      'Local Filesystem & Telegram Bot Channel storage adapters',
      'Five-role RBAC, TOTP 2FA, CSRF protection, and AES-256-GCM token encryption',
      'Zero artificial seat, workspace, or post caps — no checkout flow',
    ],
    ctaLabel: 'Read security & setup',
    ctaHref: '/security',
  },
  {
    id: 'basic_hosted_trial',
    name: 'Basic Hosted Trial',
    status: 'planned',
    statusLabel: 'Planned — not yet offered',
    price: 'TBD',
    priceMeta: 'evaluation sandbox',
    summary:
      'A future managed evaluation tier for solo creators who want to test Rexora without provisioning a server.',
    points: [
      'Pre-configured OAuth for supported channels',
      'Managed database and Asia/Kolkata (IST) scheduler',
      'No countdown timer, no active waitlist, and no live trial provisioning',
    ],
    ctaLabel: 'Not yet available',
    disabled: true,
  },
  {
    id: 'paid_hosted',
    name: 'Paid Hosted Plans',
    status: 'planned',
    statusLabel: 'Planned — not yet offered',
    price: 'TBD',
    priceMeta: 'managed teams',
    summary:
      'Roadmap offering for studios that want managed hosting, shared media storage, and multi-workspace billing.',
    points: [
      'Managed cloud hosting and automated backups',
      'Pooled media storage across workspace members',
      'Zero live payment collection or Stripe checkout until launch',
    ],
    ctaLabel: 'Not yet available',
    disabled: true,
  },
];

const COMPARE_ROWS: Array<{
  label: string;
  sandbox: boolean;
  selfHosted: boolean;
  note?: string;
}> = [
  {
    label: 'Every workspace view (overview, posts, calendar, approvals, analytics)',
    sandbox: true,
    selfHosted: true,
  },
  {
    label: 'Browser-native Creative Studio (local video clipping, caption styles, Voice Studio)',
    sandbox: true,
    selfHosted: true,
  },
  {
    label: 'Clearly labelled sample data — never mixed with live channel telemetry',
    sandbox: true,
    selfHosted: true,
  },
  {
    label: 'Local Filesystem & official Telegram Bot Channel storage adapters',
    sandbox: false,
    selfHosted: true,
    note: 'TeraBox remains pending official enterprise API approval.',
  },
  {
    label: 'Multiple isolated client workspaces & PostgreSQL row-level security',
    sandbox: false,
    selfHosted: true,
  },
  {
    label: 'Five team roles — Owner, Admin, Editor, Analyst, Viewer',
    sandbox: false,
    selfHosted: true,
  },
  {
    label: 'TOTP two-factor auth, CSRF tokens, HttpOnly sessions & AES-256-GCM token vault',
    sandbox: false,
    selfHosted: true,
  },
  {
    label: 'Your own social OAuth apps, AI provider keys & Supabase project',
    sandbox: false,
    selfHosted: true,
    note: 'YouTube publishing is wired; other official connectors await approved app credentials.',
  },
];

const FAQS = [
  {
    q: 'Is Free Self-Hosted active right now?',
    a: 'Yes. Rexora runs today in free_self_hosted mode with no artificial seat, workspace, or post limits. You bring your own server, Supabase/PostgreSQL database, media storage, and official platform OAuth or AI keys.',
  },
  {
    q: 'Can I explore the workspace before deploying?',
    a: 'Yes. The /demo sandbox opens immediately in your browser with clearly marked Sample data, requiring no account, email, or payment method.',
  },
  {
    q: 'Are Basic Hosted Trial or Paid Hosted Plans available to sign up or buy?',
    a: 'No. Both hosted tiers are planned roadmap modes and remain disabled (available: false). There is no live countdown timer, credit card form, or billing checkout anywhere on this site.',
  },
  {
    q: 'Which storage providers and social channels work today?',
    a: 'Local Filesystem and official Telegram Bot Channel storage (50 MB max upload, 20 MB max download, quota unavailable from Telegram) are implemented; TeraBox awaits official enterprise API access without password or cookie scraping. YouTube publishing is live-wired, while remaining official channel adapters require approved developer credentials.',
  },
  {
    q: 'Where does video clipping happen?',
    a: 'On your own device inside the browser. Workspace records and media metadata live in your own database and configured storage provider when self-hosted.',
  },
];

function Mark({ value, note }: { value: boolean; note?: string }) {
  return (
    <span className="inline-flex flex-col items-center gap-1">
      {value ? (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-primary">
          <Check className="h-3.5 w-3.5" aria-label="Included" />
        </span>
      ) : (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-surface-elevated text-muted">
          <Minus className="h-3.5 w-3.5" aria-label="Not included" />
        </span>
      )}
      {note && <span className="max-w-[220px] text-center text-[11px] leading-snug text-muted">{note}</span>}
    </span>
  );
}

export default function PricingPage() {
  return (
    <div className="overflow-x-clip">
      <section className="mx-auto max-w-[1200px] px-4 pb-12 pt-12 sm:px-6 lg:px-8 lg:pt-16">
        <div className="max-w-[720px]">
          <h1 className="font-heading text-[2.25rem] font-light leading-[1.08] tracking-[-0.028em] text-foreground sm:text-[3.5rem] sm:leading-[1.1]">
            Free to self-host today. Hosted plans when ready.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Run Rexora on your own infrastructure with zero artificial caps, or explore the
            browser sandbox with sample data. Managed trial and paid hosted plans are planned and
            not open for checkout yet.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/demo"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Open live demo
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <span className="font-mono text-xs tabular-nums text-muted">
              Active edition: free_self_hosted · No card required
            </span>
          </div>
        </div>

        {/* Honest 3-Column Hairline Ledger (matches Stitch PricingSelfHostedDesktop & entitlementsService) */}
        <div
          aria-label="Deployment editions"
          className="mt-12 grid grid-cols-1 divide-y divide-border border-y border-border lg:grid-cols-3 lg:divide-x lg:divide-y-0"
        >
          {EDITIONS.map((edition) => {
            const isActive = edition.status === 'active';
            return (
              <div
                key={edition.id}
                className="flex flex-col justify-between gap-6 py-8 lg:px-8 lg:first:pl-0 lg:last:pr-0"
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-[18px] font-semibold tracking-[-0.01em] text-foreground">
                      {edition.name}
                    </h2>
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        isActive ? 'text-primary' : 'text-accent-warm'
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isActive ? 'bg-primary' : 'bg-accent-warm'
                        }`}
                        aria-hidden="true"
                      />
                      {edition.statusLabel}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2.5">
                    <span
                      className={`font-mono text-2xl font-medium tabular-nums tracking-[-0.02em] ${
                        isActive ? 'text-foreground' : 'text-muted'
                      }`}
                    >
                      {edition.price}
                    </span>
                    <span className="text-xs text-muted">{edition.priceMeta}</span>
                  </div>

                  <p className={`text-sm leading-relaxed ${isActive ? 'text-secondary' : 'text-muted'}`}>
                    {edition.summary}
                  </p>

                  <ul className="divide-y divide-border border-t border-border">
                    {edition.points.map((point) => (
                      <li
                        key={point}
                        className={`py-2.5 text-xs leading-relaxed ${
                          isActive ? 'text-secondary' : 'text-muted'
                        }`}
                      >
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>

                {edition.disabled || !edition.ctaHref ? (
                  <button
                    type="button"
                    disabled
                    className="inline-flex min-h-[44px] w-full cursor-not-allowed items-center justify-center rounded-md border border-border bg-surface-elevated px-4 py-2.5 text-sm font-medium text-muted opacity-60"
                  >
                    {edition.ctaLabel}
                  </button>
                ) : (
                  <Link
                    href={edition.ctaHref}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    {edition.ctaLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-y border-border bg-sidebar">
        <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-heading text-3xl font-normal tracking-[-0.025em] text-foreground">
              What differs between the browser sandbox and a self-hosted install.
            </h2>
          </div>

          <div className="mt-8 overflow-x-auto border-t border-border">
            <table className="w-full min-w-[640px] text-left text-sm">
              <caption className="sr-only">
                Feature comparison between the Rexora browser sandbox and a self-hosted deployment
              </caption>
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className="py-4 pr-6 text-xs font-medium text-muted">
                    Capability
                  </th>
                  <th scope="col" className="px-4 py-4 text-center text-xs font-medium text-muted">
                    Sandbox (/demo)
                  </th>
                  <th scope="col" className="px-4 py-4 text-center text-xs font-medium text-primary">
                    Free Self-Hosted
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {COMPARE_ROWS.map((row) => (
                  <tr key={row.label} className="transition-colors hover:bg-surface-elevated/60">
                    <th scope="row" className="py-4 pr-6 font-normal text-foreground">
                      {row.label}
                    </th>
                    <td className="px-4 py-4 text-center">
                      <Mark value={row.sandbox} />
                    </td>
                    <td className="px-4 py-4 text-center">
                      <Mark value={row.selfHosted} note={row.note} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-heading text-3xl font-normal tracking-[-0.025em] text-foreground">
              Straight answers about editions and limits.
            </h2>
          </div>
          <div className="lg:col-span-8">
            <dl className="divide-y divide-border border-y border-border">
              {FAQS.map((item) => (
                <div key={item.q} className="py-5">
                  <dt className="text-sm font-semibold text-foreground">{item.q}</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-muted">{item.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 pb-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-t border-border pt-10 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-2xl font-normal tracking-[-0.02em] text-foreground sm:text-3xl">
              Try the sample workspace before provisioning anything.
            </h2>
            <p className="mt-2 text-sm text-muted">
              Isolated Sample data in your browser — no account, no card, no email.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/demo"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-border bg-surface px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Open live demo
            </Link>
            <Link
              href="/security"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium text-secondary transition-colors hover:bg-surface-elevated hover:text-foreground"
            >
              Security specs
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
