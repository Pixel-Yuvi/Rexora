import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  CalendarClock,
  CheckSquare,
  FileSpreadsheet,
  Hash,
  LayoutGrid,
  Repeat2,
  Sparkles,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Workflows & Automation — Rexora',
  description:
    'Multi-platform Content Remixer, X thread splitting, Hashtag Vault, 3×3 Instagram Grid preview, 7×24 IST scheduling heatmap, and role-gated approvals.',
};

const WORKFLOW_PILLARS = [
  {
    icon: Repeat2,
    tag: 'Remixer',
    title: 'Multi-Platform Content Remixer',
    copy: 'Turn one master draft into a numbered X thread (<= 280 chars), spaced LinkedIn narrative, Instagram caption, and YouTube Shorts copy instantaneously on-device.',
    href: '/demo?next=/app/summit-agency/studio',
    cta: 'Open Content Studio',
  },
  {
    icon: Hash,
    tag: 'Hashtags',
    title: 'Reusable Hashtag Vault',
    copy: 'Store and insert categorized packs (Creator Launch, SaaS, Reels Growth, Behind the Scenes) with automatic duplicate filtering.',
    href: '/demo?next=/app/summit-agency/studio',
    cta: 'Open Hashtag Vault',
  },
  {
    icon: LayoutGrid,
    tag: 'Visual Grid',
    title: '3×3 Feed Grid Preview & 7×24 Heatmap',
    copy: 'Inspect how your upcoming Instagram posts line up visually before publishing, plus check schedule coverage across Asia/Kolkata hours.',
    href: '/demo?next=/app/summit-agency/calendar',
    cta: 'Inspect Grid & Heatmap',
  },
  {
    icon: FileSpreadsheet,
    tag: 'Bulk Queue',
    title: 'RFC-4180 CSV Bulk Importer & Auto-Slot',
    copy: 'Import spreadsheets with quoted captions and platform overrides, then let Auto-Slot suggest conflict-free dispatch windows.',
    href: '/demo?next=/app/summit-agency/calendar',
    cta: 'Open Calendar Queue',
  },
  {
    icon: CheckSquare,
    tag: 'Governance',
    title: 'Role-Gated Editorial Approvals',
    copy: 'Editors submit drafts into review; owners and admins approve or return feedback with full activity history.',
    href: '/demo?next=/app/summit-agency/approvals',
    cta: 'Open Approvals Queue',
  },
  {
    icon: CalendarClock,
    tag: 'On-Device AI',
    title: 'Leoi Zero-API Assistant',
    copy: 'Jump between any route, generate hooks/tags, split X threads, or toggle Overdrive aura directly in the tab with zero API keys.',
    href: '/demo?next=/app/summit-agency/overview',
    cta: 'Launch Demo Workspace',
  },
];

export default function WorkflowsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/[0.08] px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-violet-200">
          <Sparkles className="h-3 w-3" />
          Workflow Automation
        </div>
        <h1 className="mt-5 font-heading text-4xl font-semibold tracking-[-0.03em] text-[#F2F5F7] sm:text-5xl lg:text-6xl">
          Built to ship a full week{' '}
          <span className="mkt-energy-text bg-gradient-to-r from-violet-300 via-fuchsia-200 to-emerald-300 bg-clip-text text-transparent">
            in one calm flow.
          </span>
        </h1>
        <p className="mt-5 text-base leading-relaxed text-[#A7B0BD] sm:text-lg">
          Every repetitive piece of social operations — thread splitting, hashtag insertion, grid
          checks, bulk CSV imports, and client sign-offs — owns a fast, purpose-built surface.
        </p>
      </div>

      {/* Real Calendar + Approvals Visual Pair */}
      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="mkt-holo overflow-hidden rounded-3xl border border-white/[0.1] bg-[#0B0C12]">
          <div className="aspect-[16/10] overflow-hidden border-b border-white/[0.07] bg-black">
            <img
              src="/assets/marketing/calendar-desktop.webp"
              alt="Rexora Visual Calendar with 3x3 Instagram Grid Preview"
              className="h-full w-full object-cover object-top"
            />
          </div>
          <div className="p-6">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-300">
              Calendar + 3×3 Grid + IST Heatmap
            </span>
            <h2 className="mt-2 font-heading text-xl font-semibold text-[#F2F5F7]">
              See rhythm before anything publishes
            </h2>
          </div>
        </div>

        <div className="mkt-holo overflow-hidden rounded-3xl border border-white/[0.1] bg-[#0B0C12]">
          <div className="aspect-[16/10] overflow-hidden border-b border-white/[0.07] bg-black">
            <img
              src="/assets/marketing/studio-desktop.webp"
              alt="Rexora Content Studio with multi-platform remixer and hashtag vault"
              className="h-full w-full object-cover object-top"
            />
          </div>
          <div className="p-6">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-violet-300">
              Remixer + Hashtag Vault
            </span>
            <h2 className="mt-2 font-heading text-xl font-semibold text-[#F2F5F7]">
              Adapt one post for seven formats
            </h2>
          </div>
        </div>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {WORKFLOW_PILLARS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="mkt-holo flex flex-col justify-between rounded-3xl border border-white/[0.09] bg-[#0B0C12]/90 p-7"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-violet-400/25 bg-violet-500/[0.1] text-violet-200">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full border border-white/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#98A2B3]">
                    {item.tag}
                  </span>
                </div>
                <h2 className="mt-5 font-heading text-lg font-semibold text-[#F2F5F7]">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#98A2B3]">{item.copy}</p>
              </div>
              <Link
                href={item.href}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-300 hover:text-emerald-200"
              >
                {item.cta}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
