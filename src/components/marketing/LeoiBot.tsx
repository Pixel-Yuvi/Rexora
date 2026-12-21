'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowUp,
  Check,
  Copy,
  Film,
  Hash,
  RotateCcw,
  Sparkles,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type Message = {
  id: number;
  role: 'leoi' | 'user';
  text: string;
  copyText?: string;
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
  copyText?: string;
  navigate?: { href: string; label: string };
  power?: 'on' | 'off';
};

const APP_VIEWS: AppView[] = [
  {
    view: 'calendar',
    label: 'Calendar',
    keywords: ['calendar', 'plan my week', 'schedule', 'publishing queue', 'queue', 'grid', 'heatmap'],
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
    keywords: ['accounts', 'connect account', 'connected accounts', 'integrations', 'social accounts'],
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
    keywords: ['content studio', 'create content', 'new content', 'remixer'],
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
    view: 'chat',
    label: 'Team Chat',
    keywords: ['team chat', 'chat'],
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
    href: '/workflows',
    label: 'Workflows & Automation',
    keywords: ['workflows', 'automation', 'remix', 'workflow'],
  },
  {
    href: '/channels',
    label: 'Channels Hub',
    keywords: ['channels hub', 'channels', 'platforms', 'supported platforms'],
  },
  {
    href: '/pricing',
    label: 'Pricing',
    keywords: ['pricing', 'price', 'plans', 'cost', 'how much', 'tiers'],
  },
  {
    href: '/features',
    label: 'Platform',
    keywords: ['features', 'platform', 'what is rexora', 'how it works', 'product tour'],
  },
  {
    href: '/studio',
    label: 'Creative Studio showcase',
    keywords: ['studio', 'creative studio', 'video studio', 'voice studio', 'voice'],
  },
  {
    href: '/security',
    label: 'Security',
    keywords: ['security', 'compliance', 'rls', 'data protection', 'is it secure'],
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

const HASHTAG_PACKS: Record<string, string> = {
  launch: '#ProductLaunch #BuildInPublic #NewFeature #CreatorTools #SaaS #StartupLaunch #Rexora',
  saas: '#SaaS #IndieHackers #GrowthMarketing #SocialMediaOps #ContentStrategy #Productivity #WebDev',
  reels: '#Reels #Shorts #ShortFormVideo #VideoEditing #ContentCreator #VerticalVideo #ViralHooks',
  bts: '#BehindTheScenes #MakerLife #StudioSetup #CreativeProcess #Workflow #BuildLog #DesignSystem',
};

const HELP_TEXT =
  'Everything runs cleanly on-device — zero API or server required.\n\nTry:\n• "open workflows" · "open channels" · "clip a video" · "plan my week"\n• "hashtags saas" (launch / saas / reels / bts)\n• "hooks <topic>"\n• "thread: <long text>"\n• "check browser" · "power up"';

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

function splitLocalThread(raw: string): string[] {
  const words = raw.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const limit = 270;
  const chunks: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= limit) {
      current = candidate;
    } else {
      if (current) chunks.push(current);
      current = word.length > limit ? word.slice(0, limit) : word;
    }
  }
  if (current) chunks.push(current);
  const total = chunks.length;
  return chunks.map((chunk, idx) => `${idx + 1}/${total} ${chunk}`);
}

function buildHooks(topic: string): string[] {
  const clean = topic.trim() || 'your next launch';
  return [
    `Stop scrolling — here is the fastest way to level up ${clean}.`,
    `Most teams overcomplicate ${clean}. Use these 3 steps instead:`,
    `What nobody tells you about ${clean} (and how to fix it today):`,
  ];
}

function runBrowserCheck(powerOn: boolean): string {
  if (typeof window === 'undefined') return 'Browser diagnostics are only available in the tab.';
  const w = window as unknown as {
    VideoEncoder?: unknown;
    AudioContext?: unknown;
    webkitAudioContext?: unknown;
    SpeechRecognition?: unknown;
    webkitSpeechRecognition?: unknown;
  };
  const webCodecs = w.VideoEncoder ? 'Ready' : 'Unavailable';
  const webAudio = w.AudioContext || w.webkitAudioContext ? 'Ready' : 'Unavailable';
  const speech = w.SpeechRecognition || w.webkitSpeechRecognition ? 'Ready' : 'Unavailable';
  const viewport = `${window.innerWidth}×${window.innerHeight}`;
  return `On-device check:\n• WebCodecs MP4: ${webCodecs}\n• Web Audio API: ${webAudio}\n• Voice dictation: ${speech}\n• Viewport: ${viewport}\n• Aura mode: ${powerOn ? 'Overdrive' : 'Fluent'}`;
}

/**
 * Cute comfy AI firefly-companion mascot for Leoi (no aggressive logos).
 * Soft rounded obsidian capsule silhouette with blinking pastel-cyan/violet eyes
 * and a tiny four-point Firefly spark above.
 */
const LeoiMascot: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="leoi-face-grad" x1="8" y1="12" x2="40" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#DDD6FE" />
        <stop offset="55%" stopColor="#A78BFA" />
        <stop offset="100%" stopColor="#7C3AED" />
      </linearGradient>
      <linearGradient id="leoi-spark-grad" x1="20" y1="2" x2="28" y2="12" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#E0F2FE" />
        <stop offset="100%" stopColor="#C4B5FD" />
      </linearGradient>
    </defs>

    {/* Tiny floating Firefly spark */}
    <path
      d="M24 2.5C24.55 6.1 25.4 6.95 29 7.5C25.4 8.05 24.55 8.9 24 12.5C23.45 8.9 22.6 8.05 19 7.5C22.6 6.95 23.45 6.1 24 2.5Z"
      fill="url(#leoi-spark-grad)"
    />

    {/* Soft rounded ear puffs */}
    <circle cx="9.5" cy="27" r="4" fill="#8B5CF6" fillOpacity="0.65" />
    <circle cx="38.5" cy="27" r="4" fill="#8B5CF6" fillOpacity="0.65" />

    {/* Plump rounded buddy head */}
    <rect x="8.5" y="14" width="31" height="25" rx="12.5" fill="url(#leoi-face-grad)" />

    {/* Cozy obsidian visor */}
    <rect x="12.5" y="18.5" width="23" height="15.5" rx="7.75" fill="#0B0914" />

    {/* Cute blinking glowing eyes */}
    <rect className="leoi-eye" x="17.2" y="23.4" width="3.6" height="5.4" rx="1.8" fill="#E0F2FE" />
    <rect className="leoi-eye" x="27.2" y="23.4" width="3.6" height="5.4" rx="1.8" fill="#E0F2FE" />

    {/* Tiny soft blush cheeks */}
    <circle cx="15.4" cy="29.6" r="1.35" fill="#F0ABFC" fillOpacity="0.45" />
    <circle cx="32.6" cy="29.6" r="1.35" fill="#F0ABFC" fillOpacity="0.45" />
  </svg>
);

const INITIAL_MESSAGE: Message = {
  id: 0,
  role: 'leoi',
  text: "Hey! I'm Leoi — your calm, zero-API Rexora companion. Navigate anywhere, generate hooks/hashtags, split X threads, or toggle page aura right here.",
};

export const LeoiBot: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [power, setPower] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);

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
  const isFresh = messages.length <= 1;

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
    return inApp ? direct : `/demo?next=${encodeURIComponent(direct)}`;
  };

  const decide = (raw: string): Reply => {
    const query = normalize(raw);
    if (!query) return { text: 'Type a command or tap any quick tile above.' };

    // 1. Page aura toggle
    if (
      /(^|\s)(power up|power on|activate power|overdrive|max power|supercharge|turbo|energize)(\s|$)/.test(
        query,
      )
    ) {
      return power
        ? { text: 'Overdrive aura is already glowing. Say "power down" anytime.' }
        : {
            power: 'on',
            text: 'Overdrive aura engaged — ambient glow, motion pulses, and holographic cards are dialed up.',
          };
    }
    if (/(^|\s)(power down|power off|calm down|calm|normal mode|chill|relax)(\s|$)/.test(query)) {
      return !power
        ? { text: 'Already in calm mode. Say "power up" whenever you want extra glow.' }
        : { power: 'off', text: 'Switched back to calm mode.' };
    }

    // 2. Help
    if (/(^|\s)(help|commands|what can you do|who are you|what are you)(\s|$)/.test(query)) {
      return { text: HELP_TEXT };
    }

    // 3. Zero-API creator tasks
    const trimmed = raw.trim();
    if (/^thread\s*[:-]\s*/i.test(trimmed)) {
      const body = trimmed.replace(/^thread\s*[:-]\s*/i, '').trim();
      const tweets = splitLocalThread(body);
      if (!tweets.length) {
        return { text: 'Paste text after "thread:" — e.g. thread: Your long draft here.' };
      }
      const out = tweets.join('\n\n');
      return { text: `Split into ${tweets.length} post(s):\n\n${out}`, copyText: out };
    }
    if (/(^|\s)(hashtags?|tags?)(\s|$)/.test(query)) {
      const key = Object.keys(HASHTAG_PACKS).find((k) => query.includes(k)) || 'launch';
      const tags = HASHTAG_PACKS[key]!;
      return {
        text: `${key.toUpperCase()} pack:\n${tags}\n\nTry: hashtags saas, reels, or bts.`,
        copyText: tags,
      };
    }
    if (/^(hooks?|ideas?)\b/i.test(trimmed)) {
      const topic = trimmed.replace(/^(hooks?|ideas?)\s*[:-]?\s*/i, '').trim();
      const hooks = buildHooks(topic);
      const out = hooks.map((h, i) => `${i + 1}. ${h}`).join('\n');
      return { text: `3 hooks${topic ? ` for "${topic}"` : ''}:\n\n${out}`, copyText: out };
    }
    if (/(^|\s)(check browser|check device|browser check|diagnostics?|status)(\s|$)/.test(query)) {
      return { text: runBrowserCheck(power) };
    }

    if (/^(hi|hello|hey|yo|sup)(\s|$)/.test(query)) {
      return {
        text: "Hey! Ready when you are — open a page, clip a reel, grab hashtags, or switch on Overdrive aura.",
      };
    }

    // 4. Workspace routes
    for (const view of APP_VIEWS) {
      if (matchesAny(query, view.keywords)) {
        const href = resolveAppHref(view.view);
        return {
          navigate: { href, label: view.label },
          text: inApp
            ? `Switching to ${view.label}.`
            : `Opening ${view.label} in your sandbox workspace.`,
        };
      }
    }

    // 5. Marketing routes
    for (const route of MARKETING_ROUTES) {
      if (matchesAny(query, route.keywords)) {
        return {
          navigate: { href: route.href, label: route.label },
          text: `Navigating to ${route.label}.`,
        };
      }
    }

    return {
      text: 'Zero external calls made. Try "open studio", "open workflows", "hashtags saas", "hooks launch", or "check browser".',
    };
  };

  const run = (raw: string) => {
    const text = raw.trim();
    if (!text) return;

    const reply = decide(text);
    const userMessage: Message = { id: nextId.current++, role: 'user', text };
    const botMessage: Message = {
      id: nextId.current++,
      role: 'leoi',
      text: reply.text,
      ...(reply.copyText ? { copyText: reply.copyText } : {}),
    };
    setMessages((prev) => [...prev, userMessage, botMessage]);
    setInput('');

    if (reply.power) setPower(reply.power === 'on');

    if (reply.navigate) {
      if (navTimer.current !== null) window.clearTimeout(navTimer.current);
      const target = reply.navigate.href;
      navTimer.current = window.setTimeout(() => {
        setOpen(false);
        router.push(target);
      }, 320);
    }
  };

  const handleCopy = (id: number, text: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
  };

  const launchCards = [
    { label: 'Clip Studio', prompt: 'clip a video', icon: Film, hint: 'WebCodecs 9:16 cuts' },
    { label: 'Post Hooks', prompt: 'hooks launch', icon: Wand2, hint: '3 viral openers' },
    { label: 'Hashtag Pack', prompt: 'hashtags reels', icon: Hash, hint: 'Ready to copy' },
    {
      label: power ? 'Calm Mode' : 'Overdrive Aura',
      prompt: power ? 'power down' : 'power up',
      icon: Zap,
      hint: power ? 'Return to subtle' : 'Boost ambient glow',
    },
  ];

  const compactChips = [
    { label: 'Demo', prompt: 'open demo' },
    { label: 'Workflows', prompt: 'open workflows' },
    { label: 'Channels', prompt: 'open channels' },
    { label: 'Check', prompt: 'check browser' },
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
          aria-label="Leoi assistant"
          className="leoi-panel absolute bottom-[calc(100%+0.75rem)] right-0 flex h-[min(530px,calc(100dvh-11rem))] w-[min(372px,calc(100vw-2rem))] flex-col overflow-hidden rounded-[26px] border border-white/[0.11] bg-[#09090F]/[0.96] text-left shadow-[0_30px_90px_-18px_rgba(15,10,36,0.9),0_0_40px_-14px_rgba(139,92,246,0.35)] backdrop-blur-2xl"
        >
          {/* Firefly-Grok Frosted Header */}
          <div className="relative flex items-center gap-3 border-b border-white/[0.07] bg-[radial-gradient(ellipse_at_top_left,rgba(139,92,246,0.18),rgba(12,11,20,0.95)_70%)] px-4 py-3.5">
            <span className="leoi-orb relative flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-white/[0.14]">
              <LeoiMascot className="h-7 w-7" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="leoi-title font-heading text-[15px] font-semibold tracking-[-0.015em]">
                  Leoi
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-violet-400/25 bg-violet-500/[0.12] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-violet-200">
                  <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                  Local
                </span>
              </div>
              <p className="mt-0.5 truncate text-[11px] text-[#9A95B0]">
                On-device assistant · zero API needed
              </p>
            </div>
            {messages.length > 1 && (
              <button
                type="button"
                onClick={() => setMessages([INITIAL_MESSAGE])}
                aria-label="Reset Leoi conversation"
                title="Clear chat"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-[#ACA6C4] transition-colors hover:border-white/20 hover:text-white focus:outline-none"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                fabRef.current?.focus();
              }}
              aria-label="Close Leoi assistant"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-[#ACA6C4] transition-colors hover:border-white/20 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Conversation / Grok-Style Launch Cards */}
          <div
            ref={logRef}
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            aria-label="Conversation with Leoi"
            className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'leoi-msg flex',
                  message.role === 'user' ? 'justify-end' : 'justify-start',
                )}
              >
                <div
                  className={cn(
                    'flex max-w-[88%] flex-col gap-1',
                    message.role === 'user' ? 'items-end' : 'items-start',
                  )}
                >
                  <p
                    className={cn(
                      'whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed',
                      message.role === 'user'
                        ? 'rounded-br-sm border border-violet-400/30 bg-gradient-to-br from-[#2B204A] to-[#1D1535] text-[#F5F3FF] shadow-[0_8px_24px_-12px_rgba(124,58,237,0.7)]'
                        : 'rounded-bl-sm border border-white/[0.07] bg-white/[0.035] text-[#E6E2F3]',
                    )}
                  >
                    {message.text}
                  </p>
                  {message.copyText && (
                    <button
                      type="button"
                      onClick={() => handleCopy(message.id, message.copyText!)}
                      className="inline-flex items-center gap-1 rounded-full border border-white/[0.1] bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-violet-200 transition-colors hover:border-violet-400/40 hover:bg-violet-500/[0.14]"
                    >
                      {copiedId === message.id ? (
                        <>
                          <Check className="h-2.5 w-2.5 text-emerald-300" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-2.5 w-2.5" />
                          Copy
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))}

            {isFresh && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                {launchCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.label}
                      type="button"
                      onClick={() => run(card.prompt)}
                      className="group rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3 text-left transition-all hover:-translate-y-px hover:border-violet-400/35 hover:bg-violet-500/[0.08]"
                    >
                      <Icon className="h-4 w-4 text-violet-300 transition-transform group-hover:scale-110" />
                      <p className="mt-2 text-xs font-semibold text-[#F4F2FA]">{card.label}</p>
                      <p className="mt-0.5 text-[10px] text-[#8E88A6]">{card.hint}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Compact Nav Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto border-t border-white/[0.06] px-4 py-2">
            {compactChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => run(chip.prompt)}
                className="shrink-0 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-[#CEC9E0] transition-colors hover:border-violet-400/35 hover:bg-violet-500/[0.12] hover:text-white"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Firefly Pill Composer */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              run(input);
            }}
            className="border-t border-white/[0.06] bg-black/35 px-3.5 pb-3.5 pt-3"
          >
            <div className="flex items-center gap-2 rounded-2xl border border-white/[0.1] bg-[#12101B] p-1.5 transition-colors focus-within:border-violet-400/45">
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask Leoi: open page, hooks, thread: ..."
                aria-label="Message Leoi"
                autoComplete="off"
                className="h-9 min-w-0 flex-1 bg-transparent px-2.5 text-[12.5px] text-[#F5F3FF] placeholder:text-[#78728F] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send to Leoi"
                disabled={!input.trim()}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-400 to-indigo-500 text-[#09080E] transition-all hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Sleek Grok/Firefly Launcher Pill */}
      <button
        ref={fabRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close Leoi assistant' : 'Open Leoi assistant'}
        aria-expanded={open}
        aria-controls="leoi-panel"
        className="leoi-fab group relative inline-flex h-12 items-center gap-2 rounded-full border border-white/[0.14] bg-[#0B0A12]/90 pl-1.5 pr-3.5 shadow-[0_14px_40px_-10px_rgba(109,40,217,0.55)] backdrop-blur-xl transition-all hover:scale-[1.03] hover:border-violet-400/45 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090C]"
      >
        <span className="leoi-orb-ring pointer-events-none absolute -inset-px rounded-full opacity-45 transition-opacity group-hover:opacity-80" aria-hidden="true" />
        <span className="leoi-orb relative flex h-9 w-9 items-center justify-center rounded-full">
          {open ? (
            <X className="h-4 w-4 text-violet-100" aria-hidden="true" />
          ) : (
            <LeoiMascot className="h-7 w-7" />
          )}
        </span>
        <span className="relative text-xs font-semibold tracking-tight text-[#F5F3FF]">
          {open ? 'Close' : 'Leoi'}
        </span>
      </button>
    </div>
  );
};
