'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { animate, createTimeline, stagger } from 'animejs';

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Staggers section entrances using Anime.js v5.1.0 within a sub-260ms UI budget.
 * GPU-only transform & opacity; never blanks content on first paint.
 */
export function useAnimeStagger(
  containerRef: React.RefObject<HTMLElement | null>,
  selector = '[data-anime-stagger]',
  deps: React.DependencyList = [],
) {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const root = containerRef.current;
    if (!root) return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>(selector)).slice(0, 6);
    if (!targets.length) return;

    const tl = createTimeline({ defaults: { duration: 210, ease: 'outCubic' } });
    tl.add(targets, {
      opacity: [0.9, 1],
      translateY: [8, 0],
      delay: stagger(36, { start: 0 }),
    });

    return () => {
      tl.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * Coordinates crisp Next.js App Router view entry using Anime.js v5.1.0 without dimming the page.
 */
export function useAnimeRouteFlow(
  containerRef: React.RefObject<HTMLElement | null>,
  routeKey: string,
) {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = containerRef.current;
    if (!el) return;
    const anim = animate(el, {
      opacity: [0.88, 1],
      translateY: [6, 0],
      duration: 180,
      ease: 'outCubic',
    });
    return () => {
      anim.pause();
    };
  }, [containerRef, routeKey]);
}

/**
 * Anime.js v4 tabular-numeral counter for KPI metrics (260ms outCubic).
 * Preserves exact prefix/suffix/decimals formatting (e.g. "1,428,500", "266.7K", "4.92%").
 */
export const AnimeCounter: React.FC<{ value: string | number; className?: string }> = ({
  value,
  className = '',
}) => {
  const raw = String(value);
  const [display, setDisplay] = useState(raw);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setDisplay(raw);
      return;
    }

    const match = raw.match(/^([^0-9.-]*)([\d,]+(?:\.\d+)?)(.*)$/);
    if (!match) {
      setDisplay(raw);
      return;
    }

    const prefix = match[1] || '';
    const numStr = match[2] || '0';
    const suffix = match[3] || '';
    const decimals = numStr.includes('.') ? (numStr.split('.')[1]?.length ?? 0) : 0;
    const hasComma = numStr.includes(',');
    const targetNum = parseFloat(numStr.replace(/,/g, ''));

    if (!Number.isFinite(targetNum) || targetNum === 0) {
      setDisplay(raw);
      return;
    }

    const state = { n: targetNum * 0.65 };
    const anim = animate(state, {
      n: targetNum,
      duration: 280,
      ease: 'outCubic',
      onUpdate: () => {
        const current = state.n;
        const formatted = hasComma
          ? current.toLocaleString('en-US', {
              minimumFractionDigits: decimals,
              maximumFractionDigits: decimals,
            })
          : current.toFixed(decimals);
        setDisplay(`${prefix}${formatted}${suffix}`);
      },
      onComplete: () => {
        setDisplay(raw);
      },
    });

    return () => {
      anim.pause();
    };
  }, [raw]);

  return <span className={`tabular-nums ${className}`}>{display}</span>;
};

/**
 * Aniq-inspired compact SVG sparkline curve with translucent fill and fast Anime.js clip reveal.
 */
export const SparklineSvg: React.FC<{
  data: number[];
  color?: string;
  height?: number;
  className?: string;
}> = ({ data, color = 'var(--color-primary)', height = 34, className = '' }) => {
  const gradId = useId().replace(/:/g, '');
  const polyRef = useRef<SVGPathElement | null>(null);

  const safeData = data.length >= 2 ? data : [10, 14, 12, 18, 22, 26];
  const minVal = Math.min(...safeData);
  const maxVal = Math.max(...safeData);
  const span = Math.max(1, maxVal - minVal);

  const w = 160;
  const h = height;
  const padY = 4;
  const points = safeData.map((val, idx) => {
    const x = (idx / (safeData.length - 1)) * w;
    const y = h - padY - ((val - minVal) / span) * (h - padY * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const linePath = `M ${points.join(' L ')}`;
  const areaPath = `${linePath} L ${w},${h} L 0,${h} Z`;

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const pathEl = polyRef.current;
    if (!pathEl || typeof pathEl.getTotalLength !== 'function') return;
    const len = pathEl.getTotalLength();
    pathEl.style.strokeDasharray = `${len}`;
    pathEl.style.strokeDashoffset = `${len}`;
    const anim = animate(pathEl, {
      strokeDashoffset: [len, 0],
      duration: 280,
      ease: 'outCubic',
    });
    return () => {
      anim.pause();
    };
  }, [linePath]);

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className={`w-full overflow-visible ${className}`}
      style={{ height }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.28} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path
        ref={polyRef}
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

/**
 * Aniq-inspired circular radial KPI progress gauge.
 */
export const RadialProgressRing: React.FC<{
  percent: number;
  label?: string;
  size?: number;
  strokeWidth?: number;
  color?: string;
}> = ({ percent, label, size = 56, strokeWidth = 5, color = 'var(--color-primary)' }) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const targetOffset = circ - (clamped / 100) * circ;
  const arcRef = useRef<SVGCircleElement | null>(null);

  useEffect(() => {
    const el = arcRef.current;
    if (!el || prefersReducedMotion()) return;
    el.style.strokeDashoffset = `${circ}`;
    const anim = animate(el, {
      strokeDashoffset: [circ, targetOffset],
      duration: 290,
      ease: 'outCubic',
    });
    return () => {
      anim.pause();
    };
  }, [circ, targetOffset]);

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--color-border)"
          strokeWidth={strokeWidth}
        />
        <circle
          ref={arcRef}
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={targetOffset}
        />
      </svg>
      <span className="absolute text-[10px] font-mono font-bold text-foreground tabular-nums">
        {label ?? `${Math.round(clamped)}%`}
      </span>
    </div>
  );
};

/**
 * Quiet static status ring by default; rotates via Anime.js v5 only when active={true}.
 */
export const OrbitalPulseBadge: React.FC<{ className?: string; active?: boolean }> = ({
  className = 'w-8 h-8',
  active = false,
}) => {
  const ringRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    if (!active || prefersReducedMotion()) return;
    const el = ringRef.current;
    if (!el) return;
    const anim = animate(el, {
      rotate: 360,
      duration: 3600,
      ease: 'linear',
      loop: true,
    });
    return () => {
      anim.pause();
    };
  }, [active]);

  return (
    <div className={className} aria-hidden="true">
      <svg viewBox="0 0 32 32" className="w-full h-full">
        <circle
          ref={ringRef}
          cx="16"
          cy="16"
          r="11"
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="1.5"
          strokeDasharray="16 8"
          strokeLinecap="round"
          style={{ transformOrigin: '16px 16px' }}
        />
        <circle cx="16" cy="16" r="2.75" fill="var(--color-primary)" opacity="0.85" />
      </svg>
    </div>
  );
};

/**
 * Audio equalizer bars driven by Anime.js v5; static when idle, animates when active={true}.
 */
export const AudioWaveBadge: React.FC<{ className?: string; active?: boolean }> = ({
  className = 'w-9 h-9',
  active = false,
}) => {
  const wrapRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!active || prefersReducedMotion()) return;
    const svg = wrapRef.current;
    if (!svg) return;
    const rects = svg.querySelectorAll('rect');
    if (!rects.length) return;
    const anim = animate(rects, {
      scaleY: [
        { to: 1.25, duration: 420, ease: 'inOutSine' },
        { to: 0.55, duration: 480, ease: 'inOutSine' },
        { to: 1, duration: 380, ease: 'inOutSine' },
      ],
      delay: stagger(90),
      loop: true,
    });
    return () => {
      anim.pause();
    };
  }, [active]);

  return (
    <div className={className} aria-hidden="true">
      <svg ref={wrapRef} viewBox="0 0 32 32" className="w-full h-full">
        {[6, 12, 18, 24].map((x, idx) => (
          <rect
            key={x}
            x={x}
            y="8"
            width="3"
            height="16"
            rx="1.5"
            fill={idx === 2 ? 'var(--color-accent-warm)' : 'var(--color-primary)'}
            style={{ transformOrigin: `${x + 1.5}px 16px` }}
          />
        ))}
      </svg>
    </div>
  );
};

/**
 * Anime.js v5 RMS signal bars; calm static waveform when idle, animated only when active={true}.
 */
export const AnimeSignalGraphics: React.FC<{
  bars?: number;
  className?: string;
  active?: boolean;
}> = ({ bars = 20, className = '', active = false }) => {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active || prefersReducedMotion()) return;
    const el = wrapRef.current;
    if (!el) return;
    const barEls = el.querySelectorAll<HTMLElement>('[data-wave-bar]');
    if (!barEls.length) return;

    const anim = animate(barEls, {
      scaleY: [
        { to: 1.4, duration: 520, ease: 'inOutSine' },
        { to: 0.48, duration: 620, ease: 'inOutSine' },
        { to: 1, duration: 480, ease: 'inOutSine' },
      ],
      delay: stagger(42, { from: 'center' }),
      loop: true,
    });

    return () => {
      anim.pause();
    };
  }, [bars, active]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={`flex items-end gap-1 h-10 px-3 py-2 rounded-lg bg-background/80 border border-border ${className}`}
    >
      {Array.from({ length: bars }).map((_, idx) => {
        const basePct = 28 + Math.round((Math.sin(idx * 0.72) + 1) * 0.5 * 62);
        const barPx = Math.max(8, Math.round(basePct * 0.28));
        const isPeak = idx === Math.floor(bars * 0.35) || idx === Math.floor(bars * 0.7);
        return (
          <span
            key={idx}
            data-wave-bar
            style={{
              height: `${barPx}px`,
              transformOrigin: 'bottom center',
              backgroundColor: isPeak ? 'var(--color-accent-warm)' : 'var(--color-primary)',
              opacity: isPeak ? 0.85 : 0.65,
            }}
            className="block flex-1 min-w-[3px] rounded-full"
          />
        );
      })}
    </div>
  );
};
