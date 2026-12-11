'use client';

import React, { useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface Tilt3DCardProps extends React.HTMLAttributes<HTMLDivElement> {
  intensity?: number;
  glowColor?: string;
}

/**
 * Spatial 3D pointer-tracked card with specular surface sheen.
 * Respects reduced-motion & touch environments automatically.
 */
export const Tilt3DCard: React.FC<Tilt3DCardProps> = ({
  children,
  className,
  intensity = 6,
  glowColor = 'rgba(35, 199, 173, 0.16)',
  ...props
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [transform, setTransform] = useState('rotateX(0deg) rotateY(0deg)');
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * intensity * 2;
    const ry = (px - 0.5) * intensity * 2;
    setTransform(
      `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.01, 1.01, 1.01)`,
    );
    setSpotlight({ x: px * 100, y: py * 100, active: true });
  };

  const handleMouseLeave = () => {
    setTransform('rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
    setSpotlight((prev) => ({ ...prev, active: false }));
  };

  return (
    <div
      className="perspective-stage"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div
        ref={ref}
        style={{
          transform,
          transition: spotlight.active
            ? 'transform 90ms ease-out'
            : 'transform 320ms cubic-bezier(0.23, 1, 0.32, 1)',
          transformStyle: 'preserve-3d',
        }}
        className={cn(
          'relative rounded-xl border border-border glass-3d overflow-hidden',
          className,
        )}
        {...props}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: spotlight.active ? 1 : 0,
            background: `radial-gradient(280px circle at ${spotlight.x}% ${spotlight.y}%, ${glowColor}, transparent 70%)`,
          }}
        />
        <div className="relative z-10">{children}</div>
      </div>
    </div>
  );
};
