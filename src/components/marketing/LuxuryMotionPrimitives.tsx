'use client';

import React, { useRef } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from 'motion/react';
import { cn } from '@/lib/utils';

const EASE_LUXURY = [0.16, 1, 0.3, 1] as const;

interface EditorialRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export const EditorialReveal: React.FC<EditorialRevealProps> = ({
  children,
  className,
  delay = 0,
  y = 24,
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.72, delay, ease: EASE_LUXURY }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface HeadlineMaskRevealProps {
  lines: Array<{ text: string; accent?: boolean }>;
  className?: string;
}

export const HeadlineMaskReveal: React.FC<HeadlineMaskRevealProps> = ({
  lines,
  className,
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <h1
      className={cn(
        'font-heading text-4xl font-bold tracking-[-0.03em] text-[#f5f2ea] sm:text-6xl lg:text-[4.25rem] lg:leading-[1.03]',
        className,
      )}
    >
      {lines.map((line, idx) => (
        <span key={line.text} className="block overflow-hidden pb-1">
          <motion.span
            initial={prefersReduced ? false : { y: '108%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: 0.85,
              delay: prefersReduced ? 0 : 0.08 + idx * 0.11,
              ease: EASE_LUXURY,
            }}
            className={cn('block', line.accent && 'luxury-gold-text')}
          >
            {line.text}
          </motion.span>
        </span>
      ))}
    </h1>
  );
};

interface SpecularSpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
}

/**
 * Interactive 60fps cursor-tracking champagne specular sheen card.
 * Uses MotionValues directly so pointer movement triggers zero React re-renders.
 */
export const SpecularSpotlightCard: React.FC<SpecularSpotlightCardProps> = ({
  children,
  className,
  spotlightColor = 'rgba(105, 182, 162, 0.12)',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const opacity = useMotionValue(0);

  const background = useMotionTemplate`radial-gradient(380px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 70%)`;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
    opacity.set(1);
  };

  const handleLeave = () => {
    opacity.set(0);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={cn(
        'group relative overflow-hidden rounded-2xl border border-border bg-surface transition-colors duration-200 hover:border-primary/40',
        className,
      )}
    >
      {/* Top edge rim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100"
      />
      <motion.div
        aria-hidden="true"
        style={{ background, opacity }}
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};

interface KineticMarqueeProps {
  items: string[];
  className?: string;
}

export const KineticMarquee: React.FC<KineticMarqueeProps> = ({ items, className }) => {
  const doubled = [...items, ...items];

  return (
    <div
      className={cn(
        'relative overflow-hidden border-y border-[#d4af6e]/15 bg-[#08090c]/80 py-4 backdrop-blur-md',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-[#060607] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-[#060607] to-transparent"
      />
      <div className="rexora-marquee-track items-center gap-10 pr-10">
        {doubled.map((item, idx) => (
          <div
            key={`${item}-${idx}`}
            className="flex shrink-0 items-center gap-10 font-mono text-[11px] uppercase tracking-[0.26em] text-[#cfc8b8]"
          >
            <span>{item}</span>
            <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-[#d4af6e]/70" />
          </div>
        ))}
      </div>
    </div>
  );
};
