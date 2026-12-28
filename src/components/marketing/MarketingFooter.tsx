import React from 'react';
import Link from 'next/link';

const FOOTER_COLUMNS = [
  {
    title: 'Product',
    links: [
      { href: '/features', label: 'Platform overview' },
      { href: '/studio', label: 'Creative Studio' },
      { href: '/workflows', label: 'Publishing workflows' },
      { href: '/channels', label: 'Channel connectors' },
      { href: '/pricing', label: 'Deployment modes' },
    ],
  },
  {
    title: 'Workspace',
    links: [
      { href: '/demo?next=%2Fapp%2Fsummit-agency%2Foverview', label: 'Overview' },
      { href: '/demo?next=%2Fapp%2Fsummit-agency%2Fposts', label: 'Posts queue' },
      { href: '/demo?next=%2Fapp%2Fsummit-agency%2Fcalendar', label: 'Content calendar' },
      { href: '/demo?next=%2Fapp%2Fsummit-agency%2Fanalytics', label: 'Analytics' },
      { href: '/demo?next=%2Fapp%2Fsummit-agency%2Fmedia', label: 'Media library' },
    ],
  },
  {
    title: 'Creative & Team',
    links: [
      { href: '/demo?next=%2Fapp%2Fsummit-agency%2Fcreative-studio', label: 'Video clipper' },
      { href: '/demo?next=%2Fapp%2Fsummit-agency%2Fstudio', label: 'Content studio' },
      { href: '/demo?next=%2Fapp%2Fsummit-agency%2Fteam', label: 'Team & RBAC' },
      { href: '/demo?next=%2Fapp%2Fsummit-agency%2Fsettings', label: 'Settings' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { href: '/security', label: 'Security & RLS' },
      { href: '/privacy', label: 'Privacy policy' },
      { href: '/terms', label: 'Terms of service' },
      { href: '/login', label: 'Sign in' },
      { href: '/demo', label: 'Open sandbox' },
    ],
  },
];

export const MarketingFooter: React.FC = () => {
  return (
    <footer className="relative z-10 overflow-hidden border-t border-border bg-sidebar">
      <div className="mx-auto max-w-7xl px-5 pt-16 sm:px-8 lg:pt-20">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-12">
          <div className="col-span-2 md:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5 text-foreground">
              <img
                src="/assets/branding/rexora-mark.svg"
                alt="Rexora"
                width={28}
                height={28}
                className="h-7 w-7 shrink-0 object-contain"
              />
              <span className="font-heading text-xl font-medium tracking-[-0.02em]">Rexora</span>
            </Link>
            <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-muted">
              Your social media workspace for campaigns, approvals, scheduling, and local video
              clipping—built with explicit integration boundaries.
            </p>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title} className="md:col-span-2">
              <h2 className="text-[13px] font-medium text-foreground">{col.title}</h2>
              <ul className="mt-4 space-y-2.5 text-[13.5px]">
                {col.links.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-muted transition-colors duration-150 hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Rexora. Self-hostable social media workspace.</p>
          <p>Sample data is isolated and never presented as live OAuth telemetry.</p>
        </div>

        {/* Monumental editorial footer wordmark */}
        <div aria-hidden="true" className="mt-10 -mb-3 overflow-hidden text-center sm:-mb-5">
          <span className="aww-wordmark block leading-none">Rexora</span>
        </div>
      </div>
    </footer>
  );
};
