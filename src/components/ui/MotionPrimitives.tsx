'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { animate } from 'animejs';
import { prefersReducedMotion } from '@/lib/motion';
import { LUXURY_MOTION } from '@/lib/motion-tokens';
import { cn } from '@/lib/utils';

export interface AnimatedTabOption<T extends string = string> {
  id: T;
  label: React.ReactNode;
}

interface AnimatedTabsProps<T extends string = string> {
  options: Array<AnimatedTabOption<T>>;
  value: T;
  onChange: (value: T) => void;
  className?: string;
  tabClassName?: string;
  size?: 'sm' | 'md';
}

/**
 * Tactile spring-gliding segmented control inspired by Motion Primitives (MIT).
 * Zero layout shift; honors prefers-reduced-motion.
 * Replaced Framer Motion with Anime.js v4 WAAPI for hardware acceleration.
 */
export function AnimatedTabs<T extends string = string>({
  options,
  value,
  onChange,
  className,
  tabClassName,
  size = 'sm',
}: AnimatedTabsProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const [reducedMotion, setReducedMotion] = useState(() => prefersReducedMotion());

  // Follow the OS preference if it changes while the page is open.
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  const positionIndicator = useCallback(
    (animated: boolean) => {
      const indicator = indicatorRef.current;
      const container = containerRef.current;
      if (!indicator || !container) return;

      const activeButton = container.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (!activeButton) return;

      const target = activeButton.getBoundingClientRect();
      const bounds = container.getBoundingClientRect();
      const next = {
        left: target.left - bounds.left,
        top: target.top - bounds.top,
        width: target.width,
        height: target.height,
      };

      if (!animated || reducedMotion) {
        Object.assign(indicator.style, {
          left: `${next.left}px`,
          top: `${next.top}px`,
          width: `${next.width}px`,
          height: `${next.height}px`,
          opacity: '1',
        });
        return;
      }

      animate(indicator, {
        ...next,
        opacity: 1,
        duration: LUXURY_MOTION.micro.duration,
        ease: LUXURY_MOTION.micro.ease,
      });
    },
    [reducedMotion],
  );

  // Position before paint so the indicator never covers the whole control.
  useLayoutEffect(() => {
    positionIndicator(true);
  }, [value, positionIndicator]);

  // Keep the indicator aligned when the sidebar collapses or the viewport changes.
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;

    let frame = 0;
    let seenInitialSize = false;
    const observer = new ResizeObserver(() => {
      if (!seenInitialSize) {
        seenInitialSize = true;
        return;
      }
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => positionIndicator(true));
    });
    observer.observe(container);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [positionIndicator]);

  return (
    <div
      ref={containerRef}
      role="group"
      className={cn(
        'relative inline-flex items-center rounded-xl border border-border bg-surface-elevated p-1 gap-0.5',
        className,
      )}
    >
      <span
        ref={indicatorRef}
        className="absolute left-0 top-0 rounded-lg bg-primary shadow-sm pointer-events-none"
        aria-hidden="true"
        style={{
          left: 0,
          top: 0,
          width: 0,
          height: 0,
          opacity: 0,
          willChange: 'left, top, width, height, opacity',
        }}
      />
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.id)}
            className={cn(
              'relative inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors active:scale-[0.98] select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
              size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-xs',
              active ? 'text-background font-semibold' : 'text-muted hover:text-foreground',
              tabClassName,
            )}
          >
            <span className="relative z-10 inline-flex items-center gap-1.5">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
