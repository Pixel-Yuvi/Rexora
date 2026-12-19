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
import {
  EditorialReveal,
  HeadlineMaskReveal,
  SpecularSpotlightCard,
} from '@/components/marketing/LuxuryMotionPrimitives';

export const metadata: Metadata = {
  title: 'Platform Modules — Rexora',
  description:
    'Explore Rexora’s dedicated workspace modules: Content Studio, Publishing Calendar, Media Library, Approvals, Team RBAC, and Analytics.',
};

const WORKFLOW_STEPS = [
  { step: '01', label: 'Draft' },
  { step: '02', label: 'Channel Override' },
  { step: '03', label: 'Team Review' },
  { step: '04', label: 'Approval Gate' },
  { step: '05', label: 'Queue Dispatch' },
];

const MODULES = [
  {
    index: '01',
    title: 'Content Studio & Post Composer',
    category: 'Creation',
    description:
      'Draft multi-platform posts with per-channel caption overrides, media attachments, and AI writing assistance grounded in your brand voice.',
    href: '/app/summit-agency/content',
    icon: Layers,
  },
  {
    index: '02',
    title: 'Calendar & Publishing Queues',
    category: 'Scheduling',
    description:
      'Visualize scheduled content across days and weeks, reschedule cleanly, and track draft, scheduled, published, and failed states.',
    href: '/app/summit-agency/calendar',
    icon: CalendarDays,
  },
  {
    index: '03',
    title: 'Reusable Media Library',
    category: 'Assets',
    description:
      'Organize images and video assets inside workspace-isolated folder namespaces with MIME verification and signed upload URLs.',
    href: '/app/summit-agency/media',
    icon: FolderKanban,
  },
  {
    index: '04',
    title: 'Editorial Approvals',
    category: 'Governance',
    description:
      'Route sensitive campaigns through structured review queues with revision notes before any post is cleared for scheduling.',
    href: '/app/summit-agency/approvals',
    icon: CheckSquare,
  },
  {
    index: '05',
    title: 'Team Collaboration & RBAC',
    category: 'Multi-Tenancy',
    description:
      'Manage workspace invitations, role permissions (owner, admin, editor, analyst, viewer), and strict tenant separation.',
    href: '/app/summit-agency/team',
    icon: Users,
  },
  {
    index: '06',
    title: 'Team Chat & Notifications',
    category: 'Coordination',
    description:
      'Keep campaign discussions, approval alerts, and activity logs scoped to the active workspace.',
    href: '/app/summit-agency/chat',
    icon: MessageSquare,
  },
  {
    index: '07',
    title: 'Analytics & Reporting',
    category: 'Insights',
    description:
      'Inspect post performance and channel trends with explicit provenance labels separating sandbox demo data from live synced metrics.',
    href: '/app/summit-agency/analytics',
    icon: BarChart3,
  },
  {
    index: '08',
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
        <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#e7cfa0]">
          Platform Architecture
        </p>
        <HeadlineMaskReveal
          className="mt-4 sm:text-5xl lg:text-6xl"
          lines={[
            { text: 'Eight focused modules.' },
            { text: 'One sovereign engine.', accent: true },
          ]}
        />
        <p className="mt-6 text-base leading-relaxed text-[#b6afa0] sm:text-lg">
          Instead of cramming every discipline into one overloaded screen, Rexora gives creation,
          scheduling, approvals, media, and governance their own dedicated routes backed by a
          unified Express + PostgreSQL architecture.
        </p>
      </div>

      {/* Horizontal Editorial Workflow Strip */}
      <EditorialReveal className="mt-12">
        <div className="grid grid-cols-2 gap-3 rounded-3xl border border-[#d4af6e]/20 bg-[#0a0b0e]/85 p-5 sm:grid-cols-5">
          {WORKFLOW_STEPS.map((w, idx) => (
            <div
              key={w.step}
              className="relative flex flex-col rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5"
            >
              <span className="font-mono text-[10px] tracking-[0.22em] text-[#e7cfa0]">
                {w.step}
              </span>
              <span className="mt-1 font-heading text-sm font-semibold text-[#f5f2ea]">
                {w.label}
              </span>
              {idx < WORKFLOW_STEPS.length - 1 && (
                <ArrowRight
                  aria-hidden="true"
                  className="absolute -right-2.5 top-1/2 hidden h-3.5 w-3.5 -translate-y-1/2 text-[#d4af6e]/60 sm:block"
                />
              )}
            </div>
          ))}
        </div>
      </EditorialReveal>

      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
        {MODULES.map((mod, idx) => {
          const Icon = mod.icon;
          return (
            <EditorialReveal key={mod.title} delay={(idx % 4) * 0.06}>
              <SpecularSpotlightCard className="h-full p-8">
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#d4af6e]/25 bg-[#d4af6e]/10 text-[#e7cfa0]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#cfc8b8]">
                        {mod.index} · {mod.category}
                      </span>
                    </div>
                    <h2 className="mt-6 font-heading text-xl font-bold text-[#f5f2ea]">
                      {mod.title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#a8a194]">
                      {mod.description}
                    </p>
                  </div>
                  <div className="mt-6 border-t border-white/[0.07] pt-4">
                    <Link
                      href={mod.href}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#e7cfa0] transition-colors hover:text-[#f5e6c4]"
                    >
                      Open in Demo Workspace
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </SpecularSpotlightCard>
            </EditorialReveal>
          );
        })}
      </div>

      <EditorialReveal className="mt-16">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[28px] border border-[#d4af6e]/28 bg-[#0b0c0f]/90 p-8 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#d4af6e]/30 bg-[#d4af6e]/10 text-[#e7cfa0]">
              <Shield className="h-6 w-6" />
            </span>
            <div>
              <h2 className="font-heading text-xl font-bold text-[#f5f2ea]">
                Verify our tenant isolation &amp; security guarantees
              </h2>
              <p className="mt-1 text-sm text-[#9e978a]">
                Inspect JWT separation, signed 2FA, CSRF guards, and PostgreSQL RLS on the Security
                page.
              </p>
            </div>
          </div>
          <Link
            href="/security"
            className="luxury-gold-btn rexora-sheen inline-flex shrink-0 items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-[#0b0a08]"
          >
            View Security Page
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </EditorialReveal>
    </div>
  );
}
