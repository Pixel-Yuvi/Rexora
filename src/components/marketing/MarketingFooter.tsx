import React from 'react';
import Link from 'next/link';

const PRODUCT_LINKS = [
  { href: '/features', label: 'Platform' },
  { href: '/studio', label: 'Creative Studio' },
  { href: '/workflows', label: 'Workflows' },
  { href: '/channels', label: 'Channels' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/security', label: 'Security' },
];

const DEMO_LINKS = [
  { next: '/app/summit-agency/overview', label: 'Workspace overview' },
  { next: '/app/summit-agency/posts', label: 'Posts queue' },
  { next: '/app/summit-agency/calendar', label: 'Content calendar' },
  { next: '/app/summit-agency/creative-studio', label: 'Creative Studio' },
];

export const MarketingFooter: React.FC = () => {
  return (
    <footer className="relative z-10 border-t border-border bg-sidebar">
      <div className="mx-auto max-w-7xl px-5 pb-12 pt-16 sm:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5 text-foreground">
              <img
                src="/assets/branding/rexora-mark.svg"
                alt="Rexora"
                width={28}
                height={30}
                className="h-7 w-7 shrink-0 object-contain"
              />
              <span className="font-heading text-xl font-medium tracking-[-0.02em]">Rexora</span>
            </Link>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-muted">
              A calm social media workspace for planning campaigns, reviewing drafts with your team,
              and clipping vertical video directly inside your browser.
            </p>
            <p className="mt-5 text-xs text-muted">
              Sample workspace data is always clearly labelled and isolated from live OAuth accounts.
            </p>
          </div>

          <div className="md:col-span-2 md:col-start-6">
            <h2 className="text-sm font-semibold text-foreground">Product</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PRODUCT_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-muted transition-colors hover:text-foreground">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-sm font-semibold text-foreground">Try the workspace</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {DEMO_LINKS.map((item) => (
                <li key={item.next}>
                  <Link
                    href={`/demo?next=${encodeURIComponent(item.next)}`}
                    className="text-muted transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-sm font-semibold text-foreground">Account</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/login" className="text-muted transition-colors hover:text-foreground">
                  Sign in
                </Link>
              </li>
              <li>
                <Link href="/demo" className="text-muted transition-colors hover:text-foreground">
                  Open sandbox
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-muted transition-colors hover:text-foreground">
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-muted transition-colors hover:text-foreground">
                  Terms of service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Rexora. Self-hostable social media workspace.</p>
          <p>Local-first video processing with row-level database isolation.</p>
        </div>
      </div>
    </footer>
  );
};
