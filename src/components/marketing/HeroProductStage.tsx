'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

/**
 * Scroll-linked editorial stage framing genuine captured Rexora UI screens.
 * Keeps SSR/initial client DOM identical (`mounted` guard avoids React #418).
 */
export const HeroProductStage: React.FC = () => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const prefersReduced = useReducedMotion();
  const reduceMotion = mounted && Boolean(prefersReduced);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ['start end', 'end start'],
  });

  const rotateX = useTransform(scrollYProgress, [0, 0.35], [4, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.35], [0.985, 1]);

  return (
    <div ref={wrapRef} className="perspective-stage relative mx-auto mt-10 max-w-6xl lg:mt-12">
      <motion.div
        style={reduceMotion ? undefined : { rotateX, scale, transformOrigin: '50% 0%' }}
        className="rounded-[20px] border border-border bg-surface p-2 mkt-stage-shadow sm:p-3"
      >
        <div className="overflow-hidden rounded-[13px] border border-border bg-sidebar">
          <div className="flex items-center justify-between gap-3 border-b border-border bg-surface px-4 py-2.5">
            <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-border" />
              <span className="h-2.5 w-2.5 rounded-full bg-border" />
              <span className="h-2.5 w-2.5 rounded-full bg-border" />
            </div>
            <span className="min-w-0 truncate font-mono text-[11px] text-muted">
              /app/summit-agency/overview
            </span>
            <span className="shrink-0 whitespace-nowrap rounded-md bg-primary/15 px-2.5 py-0.5 text-[11px] font-medium text-primary">
              Sample workspace
            </span>
          </div>
          <div className="aspect-[16/10] overflow-hidden bg-background">
            <img
              src="/assets/marketing/overview-desktop.webp"
              alt="Rexora workspace overview showing reach trajectory, upcoming queue, and account health"
              className="h-full w-full object-cover object-top"
            />
          </div>
        </div>
      </motion.div>

      {/* Overlapping companion mobile capture (genuine Rexora responsive layout) */}
      <div className="absolute -bottom-6 -right-3 hidden w-[172px] overflow-hidden rounded-[24px] border border-border bg-sidebar p-1.5 mkt-stage-shadow lg:block">
        <div className="overflow-hidden rounded-[18px] bg-background">
          <img
            src="/assets/marketing/overview-mobile.webp"
            alt="Rexora mobile overview at 390px viewport"
            className="aspect-[9/19] w-full object-cover object-top"
          />
        </div>
      </div>
    </div>
  );
};
