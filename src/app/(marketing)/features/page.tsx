import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  FileText,
  Image as ImageIcon,
  MessageSquare,
  ShieldCheck,
  Users,
  Workflow,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Platform — Rexora',
  description:
    'Content Studio, publishing calendar, media library, editorial approvals, team roles, chat, analytics and reports in one workspace.',
};

const MODULES = [
  {
    icon: CalendarDays,
    title: 'Publishing Calendar',
    copy: 'Month grid and queue views with channel filters, status colours and the workspace timezone applied to every slot.',
  },
  {
    icon: Workflow,
    title: 'Post Repository',
    copy: 'Every post carries one status — draft, pending review, scheduled, published or failed — with search, network filter and sort.',
  },
  {
    icon: ImageIcon,
    title: 'Media Library',
    copy: 'Workspace-scoped assets with per-client isolation, so one client’s footage never shows up in another workspace.',
  },
  {
    icon: CheckCircle2,
    title: 'Editorial Approvals',
    copy: 'Editors submit drafts; owners and admins approve or return with a reason. Approved posts move into the publish queue.',
  },
  {
    icon: Users,
    title: 'Team & RBAC',
    copy: 'Owner, Admin, Editor, Analyst and Viewer roles, enforced in API middleware and mirrored in the interface.',
  },
  {
    icon: MessageSquare,
    title: 'Team Chat & Notifications',
    copy: 'Workspace-scoped conversation next to the work, plus a notification inbox for approvals and assignments.',
  },
  {
    icon: BarChart3,
    title: 'Analytics',
    copy: 'Reach, engagement and per-channel breakdowns. Sandbox series and live synced channels are labelled separately.',
  },
  {
    icon: FileText,
    title: 'Reports & Activity',
    copy: 'Client-ready summaries and a workspace audit trail covering who changed what and when.',
  },
];

const LIFECYCLE = [
  { step: '01', label: 'Draft', copy: 'Write in Content Studio and attach media from the workspace library.' },
  { step: '02', label: 'Channel override', copy: 'Per-network captions, aspect ratio and first comment.' },
  { step: '03', label: 'Review', copy: 'Submitted to the approval queue with the editor’s note.' },
  { step: '04', label: 'Approval gate', copy: 'Owner or admin approves, or returns it with a reason.' },
  { step: '05', label: 'Queue dispatch', copy: 'Scheduled posts are picked up by the workspace scheduler and sent through connected channels.' },
];

const SHOTS = [
  {
    src: '/assets/marketing/studio-desktop.webp',
    alt: 'Rexora Content Studio composer with per-channel previews',
    label: 'Content Studio',
    className: 'lg:col-span-7',
  },
  {
    src: '/assets/marketing/team-desktop.webp',
    alt: 'Rexora team page showing members and role permissions',
    label: 'Team & roles',
    className: 'lg:col-span-5',
  },
  {
    src: '/assets/marketing/chat-desktop.webp',
    alt: 'Rexora workspace chat thread',
    label: 'Workspace chat',
    className: 'lg:col-span-5',
  },
  {
    src: '/assets/marketing/analytics-desktop.webp',
    alt: 'Rexora analytics dashboard with channel breakdown',
    label: 'Analytics',
    className: 'lg:col-span-7',
  },
];

export default function FeaturesPage() {
  return (
    <div>
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 lg:px-8 lg:pt-24">
        <div className="max-w-3xl">
          <h1 className="font-heading text-[2.5rem] font-normal leading-[1.06] tracking-[-0.03em] text-foreground sm:text-6xl">
            Eight modules. One shared{' '}
            <em className="italic text-primary">timeline.</em>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            The calendar, the composer, the approval queue and the analytics all read from the same
            workspace data — so a post’s status means the same thing on every screen.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/demo"
              className="mkt-power-btn inline-flex min-h-[46px] items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-strong"
            >
              Open live demo
            </Link>
            <Link
              href="/studio"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-border bg-surface px-6 py-3 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-surface-elevated"
            >
              See the Creative Studio
            </Link>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-sidebar">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <h2 className="font-heading text-3xl font-normal tracking-[-0.025em] text-foreground">
            What’s inside
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MODULES.map((m) => (
              <article
                key={m.title}
                className="mkt-holo mkt-reveal rounded-2xl border border-border bg-surface p-6 transition-colors hover:border-primary/25"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
                  <m.icon className="h-4 w-4" />
                </span>
                <h3 className="mt-4 font-heading text-base font-medium text-foreground">{m.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{m.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-primary">
              Lifecycle
            </p>
            <h2 className="mt-3 font-heading text-3xl font-medium tracking-[-0.03em] text-foreground">
              From draft to dispatch, with a gate in the middle.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              A post cannot jump straight from an editor’s draft to the publish queue. The approval
              step is a state in the database, not a convention in chat.
            </p>
          </div>
          <ol className="lg:col-span-8">
            {LIFECYCLE.map((item) => (
              <li
                key={item.step}
                className="flex gap-5 border-b border-border py-5 first:pt-0 last:border-b-0"
              >
                <span className="font-mono text-xs text-primary">{item.step}</span>
                <div>
                  <p className="text-sm font-medium text-foreground">{item.label}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{item.copy}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-y border-border bg-sidebar">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <h2 className="font-heading text-3xl font-normal tracking-[-0.025em] text-foreground">
              Real screens from the working build
            </h2>
            <p className="text-sm text-muted">Sandbox workspace · sample data</p>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-12">
            {SHOTS.map((shot) => (
              <figure
                key={shot.src}
                className={`mkt-holo overflow-hidden rounded-2xl border border-border bg-surface ${shot.className}`}
              >
                <div className="bg-[#141311]">
                  <img
                    src={shot.src}
                    alt={shot.alt}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover object-top"
                  />
                </div>
                <figcaption className="border-t border-border px-4 py-3 text-xs font-medium text-muted">
                  {shot.label}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mkt-cta flex flex-col items-start justify-between gap-6 rounded-3xl border border-border bg-surface p-8 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-primary" />
            <div>
              <h2 className="font-heading text-xl font-medium text-foreground">
                Provider-honest by design
              </h2>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">
                When a platform credential is missing or a transport does not support an action, the
                API returns a typed error instead of a simulated success.
              </p>
            </div>
          </div>
          <Link
            href="/security"
            className="mkt-power-btn inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-strong"
          >
            Security model <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
