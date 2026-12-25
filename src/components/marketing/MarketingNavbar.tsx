'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/layout/ThemeToggle';

const NAV_LINKS = [
  { href: '/features', label: 'Platform' },
  { href: '/studio', label: 'Studio' },
  { href: '/workflows', label: 'Workflows' },
  { href: '/channels', label: 'Channels' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/security', label: 'Security' },
];

export const MarketingNavbar: React.FC = () => {
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header
      className={cn(
        'sticky top-0 z-50 transition-[background-color,border-color,box-shadow] duration-200',
        scrolled
          ? 'border-b border-border bg-background/95 shadow-[0_1px_0_rgba(28,26,23,0.04)] backdrop-blur-md'
          : 'border-b border-transparent bg-background/90 backdrop-blur-sm',
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <img
            src="/assets/branding/rexora-mark.svg"
            alt="Rexora"
            width={32}
            height={34}
            className="h-8 w-8 shrink-0 object-contain"
          />
          <span className="font-heading text-[22px] font-medium tracking-[-0.025em] text-foreground">
            Rexora
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors',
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

        <div className="hidden shrink-0 items-center gap-2 md:flex">
          <ThemeToggle />
          <Link
            href="/login"
            className="whitespace-nowrap rounded-full px-4 py-2 text-[14px] font-medium text-foreground/80 transition-colors hover:text-foreground"
          >
            Sign in
          </Link>
          <Link
            href="/demo"
            className="mkt-power-btn inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-full bg-primary px-5 py-2 text-[14px] font-medium text-primary-foreground hover:bg-primary-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Open demo
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="marketing-mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div
          id="marketing-mobile-nav"
          className="border-t border-border bg-background px-5 pb-6 pt-3 md:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col divide-y divide-border/60">
            {[{ href: '/', label: 'Home' }, ...NAV_LINKS].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="py-3 text-[15px] font-medium text-foreground/85 hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-5 flex flex-col gap-2.5">
            <Link
              href="/login"
              className="rounded-full border border-border px-4 py-2.5 text-center text-sm font-medium text-foreground"
            >
              Sign in
            </Link>
            <Link
              href="/demo"
              className="rounded-full bg-primary px-4 py-2.5 text-center text-sm font-medium text-primary-foreground"
            >
              Open live demo
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
