'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/layout/ThemeToggle';

type MenuKey = 'platform' | 'resources' | null;

const PLATFORM_ITEMS = [
  {
    href: '/features',
    label: 'Workspace overview',
    desc: 'Calendar, posts, approvals, chat, and reports',
  },
  {
    href: '/studio',
    label: 'Creative Studio',
    desc: 'Browser-native WebCodecs clipping & captions',
  },
  {
    href: '/workflows',
    label: 'Publishing workflows',
    desc: 'Thread remixer, 3×3 grid preview & bulk CSV',
  },
  {
    href: '/channels',
    label: 'Channel connectors',
    desc: 'Official OAuth status across seven platforms',
  },
];

const RESOURCE_ITEMS = [
  {
    href: '/security',
    label: 'Security & RLS',
    desc: 'Tenant isolation, 2FA, and encrypted token vault',
  },
  {
    href: '/pricing',
    label: 'Deployment modes',
    desc: 'Free sandbox and self-hosted Supabase setup',
  },
  {
    href: '/privacy',
    label: 'Privacy policy',
    desc: 'Browser-local media & zero third-party trackers',
  },
  {
    href: '/terms',
    label: 'Terms of service',
    desc: 'Usage baseline and platform API boundaries',
  },
];

const DIRECT_LINKS = [
  { href: '/channels', label: 'Channels' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/security', label: 'Security' },
];

export const MarketingNavbar: React.FC = () => {
  const pathname = usePathname() || '/';
  const [openMenu, setOpenMenu] = useState<MenuKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  const toggleMenu = (key: Exclude<MenuKey, null>) => {
    setOpenMenu((prev) => (prev === key ? null : key));
  };

  return (
    <header
      ref={headerRef}
      className={cn(
        'sticky top-0 z-50 transition-[background-color,border-color,box-shadow] duration-200',
        scrolled
          ? 'border-b border-border bg-background/95 shadow-[0_1px_0_rgba(28,26,23,0.04)] backdrop-blur-md'
          : 'border-b border-border/60 bg-background/92 backdrop-blur-sm',
      )}
    >
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <img
            src="/assets/branding/rexora-mark.svg"
            alt="Rexora"
            width={28}
            height={28}
            className="h-7 w-7 shrink-0 object-contain"
          />
          <span className="font-heading text-[21px] font-medium tracking-[-0.025em] text-foreground">
            Rexora
          </span>
        </Link>

        {/* Desktop Primary Navigation with Structured Dropdowns */}
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          <div className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={openMenu === 'platform'}
              onClick={() => toggleMenu('platform')}
              className={cn(
                'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors duration-150',
                openMenu === 'platform' ||
                  ['/features', '/studio', '/workflows'].some((p) => pathname.startsWith(p))
                  ? 'bg-surface-active text-foreground'
                  : 'text-muted hover:text-foreground',
              )}
            >
              Product
              <ChevronDown
                className={cn(
                  'h-3.5 w-3.5 transition-transform duration-150',
                  openMenu === 'platform' && 'rotate-180',
                )}
              />
            </button>

            {openMenu === 'platform' && (
              <div
                role="menu"
                aria-label="Product modules"
                className="mkt-dropdown absolute left-0 top-[calc(100%+10px)] w-[320px] origin-top rounded-2xl border border-border bg-surface p-2 mkt-stage-shadow"
              >
                {PLATFORM_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    role="menuitem"
                    className={cn(
                      'block rounded-xl px-3.5 py-2.5 transition-colors duration-150',
                      pathname === item.href
                        ? 'bg-surface-active text-foreground'
                        : 'hover:bg-surface-elevated',
                    )}
                  >
                    <p className="text-[13.5px] font-semibold text-foreground">{item.label}</p>
                    <p className="mt-0.5 text-[12px] leading-snug text-muted">{item.desc}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={openMenu === 'resources'}
              onClick={() => toggleMenu('resources')}
              className={cn(
                'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors duration-150',
                openMenu === 'resources' ||
                  ['/privacy', '/terms'].some((p) => pathname.startsWith(p))
                  ? 'bg-surface-active text-foreground'
                  : 'text-muted hover:text-foreground',
              )}
            >
              Resources
              <ChevronDown
                className={cn(
                  'h-3.5 w-3.5 transition-transform duration-150',
                  openMenu === 'resources' && 'rotate-180',
                )}
              />
            </button>

            {openMenu === 'resources' && (
              <div
                role="menu"
                aria-label="Resources and documentation"
                className="mkt-dropdown absolute left-0 top-[calc(100%+10px)] w-[320px] origin-top rounded-2xl border border-border bg-surface p-2 mkt-stage-shadow"
              >
                {RESOURCE_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    role="menuitem"
                    className={cn(
                      'block rounded-xl px-3.5 py-2.5 transition-colors duration-150',
                      pathname === item.href
                        ? 'bg-surface-active text-foreground'
                        : 'hover:bg-surface-elevated',
                    )}
                  >
                    <p className="text-[13.5px] font-semibold text-foreground">{item.label}</p>
                    <p className="mt-0.5 text-[12px] leading-snug text-muted">{item.desc}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {DIRECT_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors duration-150',
                  active
                    ? 'bg-surface-active text-foreground'
                    : 'text-muted hover:text-foreground',
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls with Hairline Divider */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <ThemeToggle />
          <span aria-hidden="true" className="mx-1 h-4 w-px bg-border" />
          <Link
            href="/login"
            className="whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-medium text-foreground/85 transition-colors hover:text-foreground"
          >
            Sign in
          </Link>
          <Link
            href="/demo"
            className="mkt-power-btn inline-flex min-h-[38px] shrink-0 items-center whitespace-nowrap rounded-full bg-primary px-5 py-1.5 text-[14px] font-medium text-primary-foreground hover:bg-primary-strong"
          >
            Open demo
          </Link>
        </div>

        {/* Tablet & Mobile Controls (<= 1023px clean menu, zero wrapping at 1024px/768px/390px) */}
        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <Link
            href="/demo"
            className="hidden min-h-[38px] items-center whitespace-nowrap rounded-full bg-primary px-4 py-1.5 text-[13px] font-medium text-primary-foreground sm:inline-flex"
          >
            Open demo
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="marketing-mobile-nav"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-foreground"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="marketing-mobile-nav"
          className="border-t border-border bg-background px-5 pb-6 pt-4 lg:hidden"
        >
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <p className="text-[12px] font-semibold text-muted">Product</p>
              <nav aria-label="Product mobile" className="mt-2 flex flex-col divide-y divide-border/60">
                {PLATFORM_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="py-2.5 text-[15px] font-medium text-foreground/90 hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
            <div>
              <p className="text-[12px] font-semibold text-muted">Resources</p>
              <nav aria-label="Resources mobile" className="mt-2 flex flex-col divide-y divide-border/60">
                {RESOURCE_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="py-2.5 text-[15px] font-medium text-foreground/90 hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <Link
              href="/login"
              className="flex-1 rounded-full border border-border bg-surface px-4 py-2.5 text-center text-sm font-medium text-foreground"
            >
              Sign in
            </Link>
            <Link
              href="/demo"
              className="flex-1 rounded-full bg-primary px-4 py-2.5 text-center text-sm font-medium text-primary-foreground"
            >
              Open live demo
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
