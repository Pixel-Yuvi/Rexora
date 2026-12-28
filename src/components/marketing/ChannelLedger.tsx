'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const CHANNELS = [
  {
    name: 'YouTube',
    detail: 'OAuth 2.0 PKCE, resumable video upload, and channel analytics wired in code',
    limits: 'Titles ≤ 100 chars · Descriptions ≤ 5,000 chars',
    envKey: 'GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET',
    state: 'Awaiting live keys',
    ready: true,
  },
  {
    name: 'Instagram',
    detail: 'Meta Graph publishing and insights connector architecture',
    limits: 'Captions ≤ 2,200 chars · Video or image required',
    envKey: 'META_APP_ID / META_APP_SECRET',
    state: 'Transport planned',
    ready: false,
  },
  {
    name: 'Facebook',
    detail: 'Meta Page OAuth and scheduled feed dispatch architecture',
    limits: 'Page-scoped publishing · Link & media attachments',
    envKey: 'META_APP_ID / META_APP_SECRET',
    state: 'Transport planned',
    ready: false,
  },
  {
    name: 'TikTok',
    detail: 'Content Posting API adapter reserved',
    limits: 'Captions ≤ 2,200 chars · Video media required',
    envKey: 'TIKTOK_CLIENT_KEY / TIKTOK_CLIENT_SECRET',
    state: 'Returns HTTP 501',
    ready: false,
  },
  {
    name: 'X',
    detail: 'Thread composer and post queue adapter reserved',
    limits: '280 chars per post · Thread splitter ready',
    envKey: 'X_CLIENT_ID / X_CLIENT_SECRET',
    state: 'Returns HTTP 501',
    ready: false,
  },
  {
    name: 'LinkedIn',
    detail: 'Company and creator publishing adapter reserved',
    limits: 'Long-form updates ≤ 3,000 chars',
    envKey: 'LINKEDIN_CLIENT_ID / LINKEDIN_CLIENT_SECRET',
    state: 'Returns HTTP 501',
    ready: false,
  },
  {
    name: 'Twitch',
    detail: 'Stream announcement and clip alert adapter reserved',
    limits: 'Announcements ≤ 140 chars · Read/alert scope only',
    envKey: 'TWITCH_CLIENT_ID / TWITCH_CLIENT_SECRET',
    state: 'Returns HTTP 501',
    ready: false,
  },
];

export const ChannelLedger: React.FC = () => {
  const [openName, setOpenName] = useState<string | null>('YouTube');
  const prefersReduced = useReducedMotion();

  return (
    <ul className="divide-y divide-border border-y border-border">
      {CHANNELS.map((ch) => {
        const isOpen = openName === ch.name;
        return (
          <li key={ch.name}>
            <button
              type="button"
              onClick={() => setOpenName(isOpen ? null : ch.name)}
              aria-expanded={isOpen}
              className="group flex w-full flex-col justify-between gap-2 py-5 text-left transition-colors hover:bg-surface/40 sm:flex-row sm:items-center sm:px-2"
            >
              <div className="min-w-0 pr-4">
                <p className="text-[16px] font-medium text-foreground">{ch.name}</p>
                <p className="mt-0.5 text-[14px] text-muted">{ch.detail}</p>
              </div>
              <div className="flex shrink-0 items-center gap-4">
                <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-foreground/85">
                  <span
                    className={cn(
                      'h-1.5 w-1.5 rounded-full',
                      ch.ready ? 'bg-primary' : 'bg-accent-warm',
                    )}
                    aria-hidden="true"
                  />
                  {ch.state}
                </span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 text-muted transition-transform duration-150',
                    isOpen && 'rotate-180 text-foreground',
                  )}
                />
              </div>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="flex flex-col justify-between gap-3 pb-5 pt-1 text-[13px] text-muted sm:flex-row sm:items-center sm:px-2">
                    <span>{ch.limits}</span>
                    <code className="font-mono text-[11.5px] text-primary">{ch.envKey}</code>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
};
