import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  Bell,
  CalendarDays,
  CheckSquare,
  FolderKanban,
  Layers,
  MessageSquare,
  Shield,
  Users,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Platform Modules — Rexora',
  description:
    'Explore Rexora’s dedicated workspace modules: Content Studio, Publishing Calendar, Media Library, Approvals, Team RBAC, and Analytics.',
};

const MODULES = [
  {
    title: 'Content Studio & Post Composer',
    category: 'Creation',
    description:
      'Draft multi-platform posts with per-channel caption overrides, media attachments, and AI writing assistance grounded in your brand voice.',
    href: '/app/summit-agency/content',
    icon: Layers,
  },
  {
    title: 'Calendar & Publishing Queues',
    category: 'Scheduling',
    description:
      'Visualize scheduled content across days and weeks, reschedule cleanly, and track draft, scheduled, published, and failed states.',
    href: '/app/summit-agency/calendar',
    icon: CalendarDays,
  },
  {
    title: 'Reusable Media Library',
    category: 'Assets',
    description:
      'Organize images and video assets inside workspace-isolated folder namespaces with MIME verification and signed upload URLs.',
    href: '/app/summit-agency/media',
    icon: FolderKanban,
  },
  {
    title: 'Editorial Approvals',
    category: 'Governance',
    description:
      'Route sensitive campaigns through structured review queues with revision notes before any post is cleared for scheduling.',
    href: '/app/summit-agency/approvals',
    icon: CheckSquare,
  },
  {
    title: 'Team Collaboration & RBAC',
    category: 'Multi-Tenancy',
    description:
      'Manage workspace invitations, role permissions (owner, admin, editor, analyst, viewer), and strict tenant separation.',
    href: '/app/summit-agency/team',
    icon: Users,
  },
  {
    title: 'Team Chat & Notifications',
    category: 'Coordination',
    description:
      'Keep campaign discussions, approval alerts, and activity logs scoped to the active workspace.',
    href: '/app/summit-agency/chat',
    icon: MessageSquare,
  },
  {
    title: 'Analytics & Reporting',
    category: 'Insights',
    description:
      'Inspect post performance and channel trends with explicit provenance labels separating sandbox demo data from live synced metrics.',
    href: '/app/summit-agency/analytics',
    icon: BarChart3,
  },
  {
    title: 'Activity & Admin Controls',
    category: 'Auditability',
    description:
      'Track workspace membership requests, security events, and operational status from dedicated administrative views.',
    href: '/app/summit-agency/activity',
    icon: Bell,
  },
];

export default function FeaturesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-widest text-emerald-400">
          Platform Architecture
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Every workflow built as a focused, workspace-isolated module.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-zinc-300 sm:text-lg">
          Instead of cramming every tool into one overloaded screen, Rexora separates creation,
          scheduling, approvals, media, and administration into dedicated routes backed by a
          unified Express + PostgreSQL architecture.
        </p>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
        {MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <div
              key={mod.title}
              className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#0b100e] p-7 transition-colors hover:border-emerald-400/35"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-300">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-zinc-400">
                    {mod.category}
                  </span>
                </div>
                <h2 className="mt-5 font-display text-xl font-semibold text-white">
                  {mod.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">{mod.description}</p>
              </div>
              <div className="mt-6 border-t border-white/10 pt-4">
                <Link
                  href={mod.href}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-300 hover:text-emerald-200"
                >
                  Open in Demo Workspace
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-3xl border border-white/10 bg-[#0b100e] p-8 sm:flex-row sm:items-center">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-300">
            <Shield className="h-6 w-6" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              Need to verify security &amp; multi-tenant guarantees?
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Inspect our authentication, token separation, and RLS architecture on the Security
              page.
            </p>
          </div>
        </div>
        <Link
          href="/security"
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-5 py-3 text-sm font-semibold text-emerald-200 hover:bg-emerald-400/20"
        >
          View Security Page
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
