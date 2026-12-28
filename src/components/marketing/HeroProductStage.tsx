'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

/**
 * Scroll-linked editorial stage framing genuine captured Rexora UI screens.
 * Single hairline border (no stacked drop shadow + border noise) and zero macOS dots.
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

  const rotateX = useTransform(scrollYProgress, [0, 0.38], [3.5, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.38], [0.98, 1]);

  return (
    <div ref={wrapRef} className="perspective-stage relative mx-auto max-w-6xl">
      <motion.div
        style={reduceMotion ? undefined : { rotateX, scale, transformOrigin: '50% 0%' }}
        className="overflow-hidden rounded-2xl border border-border bg-sidebar"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border bg-surface px-4 py-2.5 sm:px-5">
          <span className="min-w-0 truncate font-mono text-[11.5px] text-muted">
            /app/summit-agency/overview
          </span>
          <span className="shrink-0 whitespace-nowrap font-mono text-[11px] text-primary">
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
      </motion.div>

      {/* Companion mobile viewport capture */}
      <div className="absolute -bottom-8 -right-2 hidden w-[180px] overflow-hidden rounded-[22px] border border-border bg-sidebar p-1.5 lg:block">
        <div className="overflow-hidden rounded-[17px] bg-background">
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
