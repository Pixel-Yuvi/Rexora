'use client';

import * as React from 'react';
import { animate } from 'animejs';
import { prefersReducedMotion } from '@/lib/motion';
import { LUXURY_MOTION } from '@/lib/motion-tokens';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

type AnimeAnim = ReturnType<typeof animate>;

export function useMagnetic(enabled = true) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const anim = React.useRef<AnimeAnim | null>(null);

  const scaleTo = React.useCallback(
    (scale: number, duration: number) => {
      if (!enabled || prefersReducedMotion() || !ref.current) return;
      anim.current?.pause();
      anim.current = animate(ref.current, { scale, duration, ease: LUXURY_MOTION.magneticHover.ease });
    },
    [enabled],
  );

  const enter = React.useCallback(() => scaleTo(LUXURY_MOTION.magneticHover.scale, LUXURY_MOTION.magneticHover.duration), [scaleTo]);
  const leave = React.useCallback(() => scaleTo(1, LUXURY_MOTION.magneticHover.duration), [scaleTo]);
  const down = React.useCallback(() => scaleTo(LUXURY_MOTION.buttonActive.scale, LUXURY_MOTION.buttonActive.duration), [scaleTo]);
  const up = React.useCallback(() => scaleTo(LUXURY_MOTION.magneticHover.scale, LUXURY_MOTION.buttonActive.duration), [scaleTo]);

  React.useEffect(() => {
    if (enabled) return;
    anim.current?.pause();
    if (ref.current) ref.current.style.transform = '';
  }, [enabled]);

  React.useEffect(
    () => () => {
      anim.current?.pause();
    },
    [],
  );

  return { ref, anim, enter, leave, down, up };
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'destructive' | 'ghost' | 'icon';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
  magnetic?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      magnetic = false,
      children,
      disabled,
      onMouseEnter,
      onMouseLeave,
      onMouseDown,
      onMouseUp,
      ...props
    },
    ref,
  ) => {
    const isDisabled = Boolean(disabled || isLoading);
    const { ref: magneticRef, enter, leave, down, up } = useMagnetic(magnetic && !isDisabled);

    const handleMouseEnter = (event: React.MouseEvent<HTMLButtonElement>) => {
      onMouseEnter?.(event);
      enter();
    };

    const handleMouseLeave = (event: React.MouseEvent<HTMLButtonElement>) => {
      onMouseLeave?.(event);
      leave();
    };

    const handleMouseDown = (event: React.MouseEvent<HTMLButtonElement>) => {
      onMouseDown?.(event);
      down();
    };

    const handleMouseUp = (event: React.MouseEvent<HTMLButtonElement>) => {
      onMouseUp?.(event);
      up();
    };

    const baseStyles =
      'inline-flex items-center justify-center font-medium transition-[color,background-color,border-color,opacity,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 select-none';

    const variants = {
      primary:
        'bg-primary text-primary-foreground font-medium hover:bg-primary-strong',
      secondary: 'bg-surface-elevated text-foreground hover:bg-surface-active border border-border',
      outline:
        'border border-border bg-transparent text-foreground hover:bg-surface-elevated hover:border-border-focus/60',
      destructive: 'bg-danger text-primary-foreground font-medium hover:opacity-90 focus-visible:ring-danger',
      ghost: 'text-secondary hover:bg-surface-elevated hover:text-foreground',
      icon: 'text-muted hover:text-foreground hover:bg-surface-elevated rounded-lg',
    };

    const sizes = {
      sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
      md: 'h-9 px-3.5 text-sm rounded-lg gap-2',
      lg: 'h-11 px-5 text-sm rounded-lg gap-2',
      icon: 'h-9 w-9 p-2 rounded-lg',
    };

    return (
      <button
        ref={ref}
        className={cn(
          baseStyles,
          // Tailwind extracts class names statically, so this mirrors
          // LUXURY_MOTION.buttonActive.scale instead of interpolating it.
          !magnetic && 'active:scale-[0.98]',
          variants[variant],
          sizes[size],
          className,
        )}
        disabled={isDisabled}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        {...props}
      >
        <span ref={magneticRef} className="inline-flex items-center" style={{ gap: 'inherit' }}>
          {isLoading && <Loader2 className="h-4 w-4 animate-spin text-current" />}
          {children}
        </span>
      </button>
    );
  },
);

Button.displayName = 'Button';
