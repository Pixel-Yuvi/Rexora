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
  return `On-device check:\n• WebCodecs MP4: ${webCodecs}\n• Web Audio API: ${webAudio}\n• Voice dictation: ${speech}\n• Viewport: ${viewport}\n• Display mode: ${powerOn ? 'High contrast' : 'Editorial'}`;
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
      label: power ? 'Calm Mode' : 'Boost Glow',
      prompt: power ? 'power down' : 'power up',
      icon: Zap,
      hint: power ? 'Return to default' : 'Subtle accent boost',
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
          className="leoi-panel absolute bottom-[calc(100%+0.75rem)] right-0 flex h-[min(520px,calc(100dvh-11rem))] w-[min(368px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border bg-surface text-left shadow-[0_24px_64px_-20px_rgba(28,26,23,0.28)]"
        >
          {/* Warm Studio Header */}
          <div className="relative flex items-center gap-3 border-b border-border bg-surface-elevated px-4 py-3.5">
            <span className="leoi-orb relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#F2EFE9]">
              <LeoiMascot className="h-6 w-6" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-heading text-[16px] font-medium text-foreground">
                  Leoi
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                  <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                  Local
                </span>
              </div>
              <p className="mt-0.5 truncate text-[11px] text-muted">
                On-device guide · zero API calls
              </p>
            </div>
            {messages.length > 1 && (
              <button
                type="button"
                onClick={() => setMessages([INITIAL_MESSAGE])}
                aria-label="Reset Leoi conversation"
                title="Clear chat"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-elevated text-muted transition-colors hover:border-primary/40 hover:text-foreground focus:outline-none"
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
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-elevated text-muted transition-colors hover:border-primary/40 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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
                      'whitespace-pre-wrap rounded-xl px-3.5 py-2.5 text-[12.5px] leading-relaxed',
                      message.role === 'user'
                        ? 'rounded-br-sm bg-primary text-primary-foreground'
                        : 'rounded-bl-sm bg-surface-elevated text-foreground',
                    )}
                  >
                    {message.text}
                  </p>
                  {message.copyText && (
                    <button
                      type="button"
                      onClick={() => handleCopy(message.id, message.copyText!)}
                      className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-elevated px-2.5 py-0.5 text-[11px] text-primary transition-colors hover:bg-surface-active"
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
                      className="group rounded-xl border border-border bg-surface-elevated/60 p-3 text-left transition-colors hover:border-primary/40 hover:bg-surface-active"
                    >
                      <Icon className="h-4 w-4 text-primary" />
                      <p className="mt-2 text-xs font-semibold text-foreground">{card.label}</p>
                      <p className="mt-0.5 text-[11px] text-muted">{card.hint}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Compact Nav Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto border-t border-border px-4 py-2">
            {compactChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => run(chip.prompt)}
                className="shrink-0 rounded-full border border-border bg-surface-elevated px-2.5 py-1 text-[11px] font-medium text-foreground/85 transition-colors hover:border-primary/35 hover:bg-primary/[0.1] hover:text-foreground"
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
            className="border-t border-border bg-surface-elevated/60 px-3.5 pb-3.5 pt-3"
          >
            <div className="flex items-center gap-2 rounded-xl border border-border bg-surface-elevated p-1.5 transition-colors focus-within:border-primary">
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask Leoi: open page, hooks, thread: ..."
                aria-label="Message Leoi"
                autoComplete="off"
                className="h-9 min-w-0 flex-1 bg-transparent px-2.5 text-[12.5px] text-foreground placeholder:text-muted focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send to Leoi"
                disabled={!input.trim()}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Calm Assistant Launcher */}
      <button
        ref={fabRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close Leoi assistant' : 'Open Leoi assistant'}
        aria-expanded={open}
        aria-controls="leoi-panel"
        className="leoi-fab group relative inline-flex h-11 items-center gap-2 rounded-full border border-border bg-surface pl-1.5 pr-4 shadow-[0_8px_24px_-8px_rgba(28,26,23,0.18)] transition-colors hover:border-primary/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <span className="leoi-orb relative flex h-8 w-8 items-center justify-center rounded-full">
          {open ? (
            <X className="h-4 w-4 text-[#F2EFE9]" aria-hidden="true" />
          ) : (
            <LeoiMascot className="h-5 w-5" />
          )}
        </span>
        <span className="relative text-[13px] font-medium text-foreground">
          {open ? 'Close' : 'Leoi'}
        </span>
      </button>
    </div>
  );
};
