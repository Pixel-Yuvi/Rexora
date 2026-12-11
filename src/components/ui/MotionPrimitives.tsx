'use client';

import React, { useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

export interface AnimatedTabOption<T extends string = string> {
  id: T;
  label: React.ReactNode;
}

interface AnimatedTabsProps<T extends string = string> {
  options: Array<AnimatedTabOption<T>>;
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  className?: string;
  tabClassName?: string;
  size?: 'sm' | 'md';
}

/**
 * Tactile spring-gliding segmented control inspired by Motion Primitives (MIT).
 * Zero layout shift; honors prefers-reduced-motion.
 */
export function AnimatedTabs<T extends string = string>({
  options,
  value,
  onChange,
  layoutId,
  className,
  tabClassName,
  size = 'sm',
}: AnimatedTabsProps<T>) {
  const reduced = useReducedMotion();

  return (
    <div
      role="group"
      className={cn(
        'inline-flex items-center rounded-xl border border-border bg-surface-elevated p-1 gap-0.5',
        className,
      )}
    >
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
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={
                  reduced ? { duration: 0 } : { type: 'spring', stiffness: 460, damping: 36 }
                }
                className="absolute inset-0 rounded-lg bg-primary shadow-sm"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  beam?: boolean;
}

/**
 * Pointer-reactive specular spotlight container inspired by Magic UI & React Bits (MIT).
 * Uses CSS custom properties cleanly with zero React state re-renders on mousemove.
 */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  beam = false,
  className,
  children,
  onMouseMove,
  onClick,
  onKeyDown,
  ...props
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!reduced) {
      const el = containerRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
        el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
      }
    }
    onMouseMove?.(e);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (onClick && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onClick(e as unknown as React.MouseEvent<HTMLDivElement>);
    }
    onKeyDown?.(e);
  };

  return (
    <div
      ref={containerRef}
      role={onClick ? 'button' : props.role}
      tabIndex={onClick ? 0 : props.tabIndex}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      onMouseMove={handleMouseMove}
      className={cn(
        'spotlight-surface relative overflow-hidden rounded-2xl border border-border glass-3d focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
        beam && 'border-beam-rim',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
};
