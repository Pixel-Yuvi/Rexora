'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/features', label: 'Platform' },
  { href: '/studio', label: 'Creative Studio' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/security', label: 'Security' },
];

export const MarketingNavbar: React.FC = () => {
  const pathname = usePathname() || '/';
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 24);
  });

  return (
    <header
      className={cn(
        'sticky top-0 z-50 transition-all duration-300',
        scrolled ? 'pt-3 px-3 sm:px-6' : 'pt-0 px-0',
      )}
    >
      <div
        className={cn(
          'mx-auto flex max-w-7xl items-center justify-between transition-all duration-300',
          scrolled
            ? 'h-14 rounded-2xl border border-[#d4af6e]/25 bg-[#090a0d]/88 px-4 shadow-[0_18px_50px_-18px_rgba(0,0,0,0.85)] backdrop-blur-2xl sm:px-5'
            : 'h-18 border-b border-white/[0.07] bg-[#060607]/70 px-4 py-3.5 backdrop-blur-xl sm:px-6 lg:px-8',
        )}
      >
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-lg text-[#f5f2ea] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d4af6e]"
        >
          <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-[#d4af6e]/35 bg-[#0e0f13] p-1.5 shadow-[0_0_20px_-6px_rgba(212,175,114,0.45)] transition-transform duration-300 group-hover:scale-105">
            <img
              src="/assets/branding/rexora-mark.svg"
              alt="Rexora mark"
              className="h-full w-full object-contain"
            />
          </span>
          <span className="font-heading text-lg font-bold tracking-[-0.02em] text-[#f5f2ea]">
            Rexora
          </span>
          <span className="hidden items-center rounded-full border border-[#d4af6e]/30 bg-[#d4af6e]/10 px-2 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.22em] text-[#e7cfa0] sm:inline-flex">
            Studio
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.025] p-1 md:flex"
        >
          {NAV_LINKS.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'relative rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
                  active ? 'text-[#f5f2ea]' : 'text-[#9e978a] hover:text-[#f5f2ea]',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="marketing-nav-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute inset-0 rounded-full border border-[#d4af6e]/35 bg-gradient-to-b from-[#d4af6e]/20 to-[#d4af6e]/5"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/login"
            className="rounded-lg px-3 py-2 text-sm font-medium text-[#cfc8b8] transition-colors hover:text-[#f5f2ea]"
          >
            Sign in
          </Link>
          <Link
            href="/app/summit-agency/overview"
            className="luxury-gold-btn rexora-sheen inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-[#0b0a08] transition-transform duration-200 hover:-translate-y-[1px]"
          >
            Launch Workspace
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <button
          type="button"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#d4af6e]/25 bg-[#0e0f13] text-[#f5f2ea] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mx-3 mt-2 rounded-2xl border border-[#d4af6e]/25 bg-[#090a0d]/95 p-4 shadow-2xl backdrop-blur-2xl md:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => {
                const active =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                      active
                        ? 'border border-[#d4af6e]/30 bg-[#d4af6e]/12 text-[#f5f2ea]'
                        : 'text-[#9e978a] hover:bg-white/[0.04] hover:text-[#f5f2ea]',
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="mt-3 flex flex-col gap-2 border-t border-white/10 pt-3">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-white/15 px-3 py-2.5 text-center text-sm font-medium text-[#f5f2ea]"
                >
                  Sign in
                </Link>
                <Link
                  href="/app/summit-agency/overview"
                  onClick={() => setMobileOpen(false)}
                  className="luxury-gold-btn rounded-xl px-3 py-2.5 text-center text-sm font-semibold text-[#0b0a08]"
                >
                  Launch Workspace
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
