import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Check, Minus } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Pricing — Rexora',
  description:
    'Open the sandbox workspace free, or self-host Rexora with your own Supabase and social OAuth credentials.',
};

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
    label: 'Browser-native Creative Studio (WebCodecs clipper, caption styles, Voice Studio)',
    sandbox: true,
    selfHosted: true,
  },
  {
    label: 'Clearly labelled sample data — never mixed with live channel data',
    sandbox: true,
    selfHosted: true,
  },
  {
    label: 'Multiple isolated client workspaces & row-level security',
    sandbox: false,
    selfHosted: true,
  },
  {
    label: 'Five team roles — Owner, Admin, Editor, Analyst, Viewer',
    sandbox: false,
    selfHosted: true,
  },
  {
    label: 'TOTP two-factor auth, CSRF tokens and HttpOnly sessions',
    sandbox: false,
    selfHosted: true,
  },
  {
    label: 'AES-256-GCM encrypted social token vault',
    sandbox: false,
    selfHosted: true,
  },
  {
    label: 'Your own social OAuth apps and Supabase project',
    sandbox: false,
    selfHosted: true,
    note: 'Publishing also depends on each platform approving your developer app.',
  },
];

const TIERS = [
  {
    name: 'Sandbox',
    price: '$0',
    note: 'no account required',
    copy: 'Walk the entire workspace with a clearly labelled sample dataset.',
    cta: 'Open live demo',
    href: '/demo',
    featured: false,
    features: [
      'All workspace views and routes',
      'Creative Studio preview and local export',
      'Interactive calendar, approvals and reports',
      'Sample data only — nothing is published',
    ],
  },
  {
    name: 'Self-Hosted',
    price: 'Your infrastructure',
    note: 'Next.js + Express + Supabase',
    copy: 'Run Rexora on your own accounts with your own OAuth applications and database.',
    cta: 'Read the security model',
    href: '/security',
    featured: true,
    features: [
      'PostgreSQL row-level security on every tenant table',
      'Isolated client workspaces and five-role RBAC',
      'TOTP 2FA, CSRF tokens and HttpOnly sessions',
      'AES-256-GCM encrypted provider tokens',
      'Connect your own YouTube, Instagram, Facebook, TikTok, X, LinkedIn and Twitch apps',
    ],
  },
  {
    name: 'Managed',
    price: 'Not yet offered',
    note: 'wait for launch',
    copy: 'We are not selling hosted seats today. Self-host or use the sandbox instead.',
    cta: 'Discuss deployment',
    href: '/login',
    featured: false,
    features: [
      'No hosted billing is active',
      'No card is collected anywhere on this site',
      'No customer testimonials or logos are invented here',
    ],
  },
];

const FAQS = [
  {
    q: 'Is the sandbox really free?',
    a: 'Yes. The /demo route boots an isolated workspace using sample data stored only in your browser session. It requires no account, no email and no card.',
  },
  {
    q: 'Can I connect real social channels from the sandbox?',
    a: 'No. The sandbox is separated from live OAuth. Real publishing requires deploying the API with your own provider credentials, approved platform apps where required, and a signed-in account.',
  },
  {
    q: 'Which platforms can Rexora connect?',
    a: 'The connector layer covers YouTube, Instagram, Facebook, TikTok, X, LinkedIn and Twitch through official OAuth 2.0 and platform APIs. Missing credentials return a typed PROVIDER_CREDENTIALS_MISSING error rather than a fake success. Twitch publishing is not supported and reports that honestly.',
  },
  {
    q: 'Where do processed videos live?',
    a: 'In your browser. Media library records may be stored in your own Supabase project when self-hosted, but Creative Studio clipping and caption burn-in happen on your device.',
  },
  {
    q: 'Is there a paid plan I can buy right now?',
    a: 'No. There is no checkout or hosted subscription in this build. Pricing reflects the deployment modes that exist today.',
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
      {note && <span className="max-w-[220px] text-center text-[10px] leading-snug text-muted">{note}</span>}
    </span>
  );
}

export default function PricingPage() {
  return (
    <div className="overflow-x-clip">
      <section className="mx-auto max-w-7xl px-4 pb-14 pt-16 sm:px-6 lg:px-8 lg:pt-24">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-heading text-[2.6rem] font-normal leading-[1.06] tracking-[-0.03em] text-foreground sm:text-6xl">
            Two ways to use Rexora. Neither hides a meter.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Open the sandbox without an account, or self-host the entire stack on your own Supabase
            project and social developer apps. There is no hosted subscription to buy in this
            build.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`mkt-holo flex flex-col rounded-2xl border p-7 ${
                tier.featured
                  ? 'border-primary/40 bg-surface mkt-stage-shadow'
                  : 'border-border bg-surface'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-heading text-lg font-semibold text-foreground">{tier.name}</h2>
                {tier.featured && (
                  <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                    Fully open
                  </span>
                )}
              </div>
              <div className="mt-5 flex flex-wrap items-baseline gap-2">
                <span className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                  {tier.price}
                </span>
                <span className="text-xs text-muted">{tier.note}</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted">{tier.copy}</p>
              <ul className="mt-6 flex-1 space-y-2.5 border-t border-border pt-5 text-sm text-foreground">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                href={tier.href}
                className={`mt-7 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                  tier.featured
                    ? 'bg-primary text-primary-foreground hover:bg-primary-strong'
                    : 'border border-border bg-surface-elevated text-foreground hover:border-primary/40 hover:bg-surface-active'
                }`}
              >
                {tier.cta}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-sidebar">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-primary">
              Capability comparison
            </p>
            <h2 className="mt-3 font-heading text-3xl font-normal tracking-[-0.025em] text-foreground">
              What differs between the sandbox and a self-hosted install.
            </h2>
          </div>

          <div className="mt-10 overflow-x-auto rounded-2xl border border-border bg-surface">
            <table className="w-full min-w-[640px] text-left text-sm">
              <caption className="sr-only">
                Feature comparison between the Rexora sandbox and a self-hosted deployment
              </caption>
              <thead>
                <tr className="border-b border-border">
                  <th
                    scope="col"
                    className="px-6 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted"
                  >
                    Capability
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-4 text-center font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted"
                  >
                    Sandbox
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-4 text-center font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-primary"
                  >
                    Self-hosted
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {COMPARE_ROWS.map((row) => (
                  <tr key={row.label} className="transition-colors hover:bg-surface-elevated/60">
                    <th scope="row" className="px-6 py-4 font-normal text-foreground">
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

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-primary">
              Questions
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.03em] text-foreground">
              Straight answers about cost and access.
            </h2>
          </div>
          <div className="lg:col-span-8">
            <dl className="divide-y divide-border rounded-2xl border border-border bg-surface">
              {FAQS.map((item) => (
                <div key={item.q} className="px-6 py-5">
                  <dt className="text-sm font-semibold text-foreground">{item.q}</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-muted">{item.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="mkt-cta relative overflow-hidden rounded-3xl border border-border bg-surface-elevated px-6 py-14 text-center sm:px-12">
          <h2 className="font-heading text-3xl font-normal tracking-[-0.025em] text-foreground sm:text-4xl">
            Try the whole workspace before you provision anything.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base text-muted">
            The sandbox opens instantly with sample data. No account, no card, no email.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/demo"
              className="mkt-power-btn inline-flex min-h-[46px] items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-strong"
            >
              Open live demo
            </Link>
            <Link
              href="/security"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-border bg-surface px-6 py-3 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-surface-active"
            >
              Read security specs
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
