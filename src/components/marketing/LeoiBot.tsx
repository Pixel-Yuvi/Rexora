'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowRight, ArrowUpRight, Sparkles, X } from 'lucide-react';
import { cn } from '@/lib/utils';

type Message = {
  id: number;
  role: 'leoi' | 'user';
  text: string;
};

type AppView = {
  view: string;
  label: string;
  keywords: string[];
};

type MarketingRoute = {
  href: string;
  label: string;
  keywords: string[];
};

type Reply = {
  text: string;
  navigate?: { href: string; label: string };
  power?: 'on' | 'off';
};

const APP_VIEWS: AppView[] = [
  {
    view: 'calendar',
    label: 'Calendar',
    keywords: ['calendar', 'plan my week', 'schedule', 'publishing queue', 'queue', 'this week'],
  },
  {
    view: 'creative-studio',
    label: 'Creative Studio',
    keywords: [
      'clip a video',
      'clip a clip',
      'clips',
      'clipper',
      'clip',
      'edit video',
      'video editor',
      'cut video',
      'captions',
      'subtitles',
      'vertical video',
      'remix',
      'render',
    ],
  },
  {
    view: 'analytics',
    label: 'Analytics',
    keywords: ['analytics', 'metrics', 'stats', 'statistics', 'reach', 'engagement'],
  },
  {
    view: 'approvals',
    label: 'Approvals',
    keywords: ['approvals', 'approve', 'pending review', 'review queue', 'review posts'],
  },
  {
    view: 'accounts',
    label: 'Accounts',
    keywords: ['accounts', 'connect account', 'connected accounts', 'channels', 'integrations', 'social accounts'],
  },
  {
    view: 'media',
    label: 'Media Library',
    keywords: ['media', 'media library', 'library', 'assets'],
  },
  {
    view: 'posts',
    label: 'Posts',
    keywords: ['posts', 'write a post', 'new post', 'draft', 'compose'],
  },
  {
    view: 'studio',
    label: 'Content Studio',
    keywords: ['content studio', 'create content', 'new content'],
  },
  {
    view: 'overview',
    label: 'Overview',
    keywords: ['overview', 'dashboard'],
  },
  {
    view: 'reports',
    label: 'Reports',
    keywords: ['reports', 'reporting'],
  },
  {
    view: 'notifications',
    label: 'Notifications',
    keywords: ['notifications', 'alerts'],
  },
  {
    view: 'activity',
    label: 'Activity',
    keywords: ['activity', 'history', 'audit log'],
  },
  {
    view: 'team',
    label: 'Team',
    keywords: ['team', 'members', 'roles'],
  },
  {
    view: 'settings',
    label: 'Settings',
    keywords: ['settings', 'preferences'],
  },
  {
    view: 'admin',
    label: 'Admin',
    keywords: ['admin', 'billing', 'workspace settings'],
  },
];

const MARKETING_ROUTES: MarketingRoute[] = [
  {
    href: '/pricing',
    label: 'Pricing',
    keywords: ['pricing', 'price', 'plans', 'cost', 'how much', 'tiers'],
  },
  {
    href: '/features',
    label: 'Platform features',
    keywords: ['features', 'platform', 'what is rexora', 'how it works', 'product tour', 'capabilities'],
  },
  {
    href: '/studio',
    label: 'Creative Studio',
    keywords: ['studio', 'creative studio', 'video studio', 'voice studio', 'voice', 'caption styling'],
  },
  {
    href: '/security',
    label: 'Security',
    keywords: ['security', 'compliance', 'rls', 'data protection', 'is it secure'],
  },
  {
    href: '/privacy',
    label: 'Privacy policy',
    keywords: ['privacy', 'privacy policy'],
  },
  {
    href: '/terms',
    label: 'Terms of service',
    keywords: ['terms', 'terms of service', 'legal'],
  },
  {
    href: '/login',
    label: 'Sign in',
    keywords: ['login', 'log in', 'sign in', 'signin', 'my account'],
  },
  {
    href: '/demo',
    label: 'Live demo',
    keywords: ['demo', 'live demo', 'sandbox', 'try it', 'try rexora'],
  },
  {
    href: '/',
    label: 'Home',
    keywords: ['home', 'homepage', 'landing page', 'start page', 'main page'],
  },
];

const DEFAULT_SLUG = 'summit-agency';

function normalize(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^a-z0-9'\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function matchesAny(query: string, keywords: string[]): boolean {
  return keywords.some((keyword) => {
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|\\s)${escaped}(\\s|$)`).test(query);
  });
}

const HELP_TEXT =
  'I can open any Rexora page, jump into a sandbox workspace task, or switch the page energy. Try “open pricing”, “clip a video”, “plan my week”, “connect accounts”, or “power up”. Everything runs on this device — no API and no server.';

const LEOI_MARK_PATHS = [
  'M110 200 C75 80 150 20 150 20 C150 20 180 95 270 125 L700 125 L560 265 L330 265 C230 265 170 225 110 200 Z',
  'M525 20 C525 20 565 85 615 115 L545 115 C505 85 485 20 525 20 Z',
  'M365 285 L145 535 L25 535 L255 285 Z',
  'M405 285 L765 285 L465 585 L705 825 L505 825 L305 625 L425 505 L385 465 L295 555 L175 435 L405 285 Z',
  'M325 585 L495 755 L695 755 L515 575 Z',
];

/** Rexora horned-R mark, recoloured for Leoi's purple orb. */
const LeoiMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 800 800" fill="none" aria-hidden="true" className={className}>
    <g fill="currentColor">
      {LEOI_MARK_PATHS.map((d) => (
        <path key={d.slice(0, 12)} d={d} />
      ))}
    </g>
  </svg>
);

export const LeoiBot: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [power, setPower] = useState(false);
  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: 0,
      role: 'leoi',
      text: "Hi, I'm Leoi — Rexora's on-device guide. I run entirely in this tab: no API, no server, no account. Ask me to open a page, launch a workspace task, or say “power up”.",
    },
  ]);

  const nextId = useRef(1);
  const navTimer = useRef<number | null>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  const workspaceSlug = useMemo(() => {
    const match = pathname.match(/^\/app\/([^/]+)/);
    return match?.[1] ?? null;
  }, [pathname]);

  const inApp = Boolean(workspaceSlug);
  const isAppArea = pathname.startsWith('/app') || pathname.startsWith('/demo');

  useEffect(() => {
    const root = document.documentElement;
    if (power) root.dataset.leoiPower = 'on';
    else delete root.dataset.leoiPower;
    return () => {
      delete root.dataset.leoiPower;
    };
  }, [power]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const node = logRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, open]);

  useEffect(() => {
    return () => {
      if (navTimer.current !== null) window.clearTimeout(navTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        fabRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const resolveAppHref = (view: string): string => {
    const slug = workspaceSlug || DEFAULT_SLUG;
    const direct = `/app/${slug}/${view}`;
    // Marketing visitors enter through /demo so the sandbox session flag is set.
    return inApp ? direct : `/demo?next=${encodeURIComponent(direct)}`;
  };

  const decide = (raw: string): Reply => {
    const query = normalize(raw);
    if (!query) {
      return { text: 'Say what you need and I will route it locally.' };
    }

    // 1. Page energy controls.
    if (
      /(^|\s)(power up|power on|activate power|activate powers|overdrive|max power|maximum power|supercharge|super charge|turbo|energize)(\s|$)/.test(
        query,
      )
    ) {
      if (power) {
        return {
          text: 'Power mode is already running at full heat. Say “power down” to return to cruise.',
        };
      }
      return {
        power: 'on',
        text: 'Power mode engaged — the aurora, orbit ring, card energy and CTA pulse are running hot. Say “power down” to calm it.',
      };
    }
    if (
      /(^|\s)(power down|power off|turn off power|turn the power off|deactivate power|deactivate|calm down|calm|normal mode|chill|relax)(\s|$)/.test(
        query,
      )
    ) {
      if (!power) {
        return { text: 'Power mode is already off. Say “power up” when you want the extra energy layer.' };
      }
      return { power: 'off', text: 'Power mode off — back to the steady cruise layer.' };
    }
    if (/(^|\s)power(\s|$)/.test(query) && /(toggle|switch|change)/.test(query)) {
      return power
        ? { power: 'off', text: 'Power mode off — back to the steady cruise layer.' }
        : {
            power: 'on',
            text: 'Power mode engaged — the aurora, orbit ring, card energy and CTA pulse are running hot.',
          };
    }

    // 2. Identity, help and small talk.
    if (/(^|\s)(help|what can you do|commands|how do i use you|what are you|who are you)(\s|$)/.test(query)) {
      return { text: HELP_TEXT };
    }
    if (/^(hi|hello|hey|yo|sup|good morning|good afternoon|good evening)(\s|$)/.test(query)) {
      return {
        text: "Hey — Leoi here, running on-device. Want the tour, a workspace task, or should I power up the page?",
      };
    }
    if (/(^|\s)(thanks|thank you|nice|great|cool|awesome)(\s|$)/.test(query)) {
      return { text: 'Anytime. Ask for another page or task whenever you are ready.' };
    }

    // 3. Workspace task takers (sandbox deep links).
    for (const view of APP_VIEWS) {
      if (matchesAny(query, view.keywords)) {
        const href = resolveAppHref(view.view);
        return {
          navigate: { href, label: view.label },
          text: inApp
            ? `Opening ${view.label} in this workspace.`
            : `Opening ${view.label} in the sandbox workspace — no account needed.`,
        };
      }
    }

    // 4. Marketing pages.
    for (const route of MARKETING_ROUTES) {
      if (matchesAny(query, route.keywords)) {
        return {
          navigate: { href: route.href, label: route.label },
          text: `Opening ${route.label}.`,
        };
      }
    }

    return {
      text: 'I only make local moves, so I did not guess. Try “open pricing”, “clip a video”, “plan my week”, or “power up”. Nothing was sent anywhere.',
    };
  };

  const run = (raw: string) => {
    const text = raw.trim();
    if (!text) return;

    const reply = decide(text);
    const userMessage: Message = { id: nextId.current++, role: 'user', text };
    const botMessage: Message = { id: nextId.current++, role: 'leoi', text: reply.text };
    setMessages((prev) => [...prev, userMessage, botMessage]);
    setInput('');

    if (reply.power) {
      setPower(reply.power === 'on');
    }

    if (reply.navigate) {
      if (navTimer.current !== null) window.clearTimeout(navTimer.current);
      const target = reply.navigate.href;
      navTimer.current = window.setTimeout(() => {
        setOpen(false);
        router.push(target);
      }, 420);
    }
  };

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    run(input);
  };

  const toggleOpen = () => setOpen((prev) => !prev);

  const quickActions = [
    { label: 'Open demo', prompt: 'open demo' },
    { label: 'Clip a video', prompt: 'clip a video' },
    { label: 'Plan my week', prompt: 'plan my week' },
    { label: 'Analytics', prompt: 'open analytics' },
    { label: power ? 'Power down' : 'Power up', prompt: power ? 'power down' : 'power up' },
  ];

  return (
    <div
      className={cn(
        'fixed right-4 z-[60] flex flex-col items-end sm:right-5',
        isAppArea ? 'bottom-32 md:bottom-16' : 'bottom-5',
      )}
    >
      {open && (
        <section
          id="leoi-panel"
          role="dialog"
          aria-modal="false"
          aria-label="Leoi, on-device assistant"
          className="leoi-panel absolute bottom-[calc(100%+0.75rem)] right-0 flex h-[min(540px,calc(100dvh-11.5rem))] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-fuchsia-400/25 bg-[#0A0612]/[0.97] text-left shadow-[0_30px_90px_-20px_rgba(124,58,237,0.6),0_0_0_1px_rgba(168,85,247,0.08)] backdrop-blur-xl"
        >
          {/* Header */}
          <div className="relative flex items-center gap-3 border-b border-fuchsia-400/15 bg-gradient-to-r from-[#1A0B2E] via-[#120822] to-[#09040F] px-4 py-3.5">
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center">
              <span className="leoi-orb-ring absolute inset-0 rounded-full opacity-80" aria-hidden="true" />
              <span className="leoi-orb relative flex h-[34px] w-[34px] items-center justify-center rounded-full text-fuchsia-50">
                <LeoiMark className="h-5 w-5 drop-shadow-[0_0_6px_rgba(240,171,252,0.65)]" />
              </span>
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="leoi-title font-heading text-[15px] font-semibold tracking-[-0.01em]">
                  Leoi
                </span>
                <span className="rounded-full border border-fuchsia-400/30 bg-fuchsia-500/[0.12] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-fuchsia-200">
                  Local
                </span>
              </div>
              <p className="mt-0.5 truncate font-mono text-[10px] text-[#B9A8CF]">
                Rexora guide · on-device · no API
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                fabRef.current?.focus();
              }}
              aria-label="Close Leoi assistant"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 text-[#D8C9EA] transition-colors hover:border-fuchsia-400/40 hover:bg-white/[0.06] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Conversation */}
          <div
            ref={logRef}
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            aria-label="Conversation with Leoi"
            className="flex-1 space-y-2.5 overflow-y-auto px-3.5 py-3.5"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn('leoi-msg flex', message.role === 'user' ? 'justify-end' : 'justify-start')}
              >
                <p
                  className={cn(
                    'max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed',
                    message.role === 'user'
                      ? 'rounded-br-md bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-[0_8px_24px_-10px_rgba(192,38,211,0.75)]'
                      : 'rounded-bl-md border border-white/[0.08] bg-white/[0.045] text-[#E4DBF0]',
                  )}
                >
                  {message.text}
                </p>
              </div>
            ))}
          </div>

          {/* Quick powers */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-white/[0.06] px-3.5 py-2.5">
            {quickActions.map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={() => run(action.prompt)}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-fuchsia-400/25 bg-fuchsia-500/[0.08] px-2.5 py-1 text-[11px] font-medium text-fuchsia-100 transition-colors hover:border-fuchsia-300/50 hover:bg-fuchsia-500/[0.16] focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
              >
                <Sparkles className="h-3 w-3 text-fuchsia-300" aria-hidden="true" />
                {action.label}
              </button>
            ))}
          </div>

          {/* Composer */}
          <form onSubmit={onSubmit} className="border-t border-white/[0.06] bg-black/30 px-3.5 pb-3 pt-3">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask Leoi to open a page or run a task…"
                aria-label="Message Leoi"
                autoComplete="off"
                className="h-10 min-w-0 flex-1 rounded-xl border border-white/10 bg-[#0E0818] px-3 text-[12.5px] text-[#F2ECFA] placeholder:text-[#7E6C96] focus:border-fuchsia-400/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400/50"
              />
              <button
                type="submit"
                aria-label="Send to Leoi"
                disabled={!input.trim()}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-center font-mono text-[9.5px] leading-relaxed text-[#8A78A3]">
              Leoi runs 100% on this device. No API, no account, no network calls.
            </p>
          </form>
        </section>
      )}

      {/* Launcher */}
      <button
        ref={fabRef}
        type="button"
        onClick={toggleOpen}
        aria-label={open ? 'Close Leoi assistant' : 'Open Leoi assistant'}
        aria-expanded={open}
        aria-controls="leoi-panel"
        className="leoi-fab group relative inline-flex h-14 w-14 items-center justify-center rounded-full transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090C]"
      >
        <span className="leoi-orb-ring absolute inset-0 rounded-full opacity-70 transition-opacity group-hover:opacity-100" aria-hidden="true" />
        <span className="leoi-orb absolute inset-[3px] flex items-center justify-center rounded-full text-fuchsia-50">
          {open ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <LeoiMark className="h-6 w-6 drop-shadow-[0_0_8px_rgba(240,171,252,0.7)]" />
          )}
        </span>
        <span className="pointer-events-none absolute right-full mr-2.5 hidden whitespace-nowrap rounded-lg border border-fuchsia-400/25 bg-[#0A0612]/95 px-2.5 py-1.5 text-[11px] font-medium text-fuchsia-100 opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 md:block">
          Ask Leoi
          <ArrowUpRight className="ml-1 inline h-3 w-3 text-fuchsia-300" aria-hidden="true" />
        </span>
      </button>
    </div>
  );
};
