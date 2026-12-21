'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';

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
    const onScroll = () => setScrolled(window.scrollY > 8);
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
        'sticky top-0 z-50 border-b transition-colors duration-200',
        scrolled
          ? 'border-white/[0.08] bg-[#08090C]/[0.88] backdrop-blur-xl'
          : 'border-transparent bg-[#08090C]/60 backdrop-blur-md',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <img
            src="/assets/branding/rexora-mark.svg"
            alt=""
            className="h-8 w-8 rounded-lg"
            width={32}
            height={32}
          />
          <span className="font-heading text-[17px] font-semibold tracking-[-0.02em] text-[#F2F5F7]">
            Rexora
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-0.5 rounded-full border border-white/[0.08] bg-white/[0.02] p-1 md:flex">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors',
                  active
                    ? 'bg-gradient-to-r from-violet-500/20 to-emerald-400/15 text-[#F2F5F7] ring-1 ring-white/[0.12]'
                    : 'text-[#98A2B3] hover:bg-white/[0.04] hover:text-[#F2F5F7]',
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 md:flex">
          <Link
            href="/login"
            className="whitespace-nowrap rounded-lg px-3 py-2 text-[13px] font-medium text-[#C4CBD6] transition-colors hover:text-white"
          >
            Sign in
          </Link>
          <Link
            href="/demo"
            className="mkt-power-btn group inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 px-4 py-2 text-[13px] font-semibold text-[#04120C] shadow-[0_8px_28px_-10px_rgba(52,211,153,0.6)] transition-transform hover:-translate-y-px focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
          >
            Open demo
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="marketing-mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-[#F2F5F7] md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div
          id="marketing-mobile-nav"
          className="border-t border-white/[0.08] bg-[#08090C] px-4 pb-5 pt-2 md:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col">
            {[{ href: '/', label: 'Home' }, ...NAV_LINKS].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-3 py-3 text-sm font-medium text-[#C4CBD6] hover:bg-white/[0.05] hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-3 flex flex-col gap-2">
            <Link
              href="/login"
              className="rounded-lg border border-white/10 px-4 py-2.5 text-center text-sm font-medium text-[#F2F5F7]"
            >
              Sign in
            </Link>
            <Link
              href="/demo"
              className="rounded-lg bg-emerald-500 px-4 py-2.5 text-center text-sm font-semibold text-[#04120C]"
            >
              Open live demo
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
