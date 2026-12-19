'use client';

import React from 'react';
import { motion, useScroll, useSpring } from 'motion/react';

/**
 * Ambient Luxury Noir canvas backdrop with drifting champagne-gold lighting,
 * architectural hairline grid, subtle SVG film grain, and a scroll-linked
 * champagne reading progress rule.
 */
export const LuxuryBackdrop: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <>
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-[#8c6d3f] via-[#e7cfa0] to-[#34d399]"
      />

      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {/* Top champagne editorial spotlight */}
        <div className="rexora-aurora-drift absolute -top-[18%] left-1/2 h-[640px] w-[960px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(212,175,114,0.16),rgba(176,141,87,0.05)_42%,transparent_72%)] blur-3xl" />

        {/* Secondary deep emerald-obsidian counterbalance */}
        <div className="rexora-aurora-drift-slow absolute top-[28%] -right-[14%] h-[560px] w-[640px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.09),rgba(13,40,34,0.04)_48%,transparent_74%)] blur-3xl" />

        {/* Lower warm bronze glow */}
        <div className="rexora-aurora-drift absolute bottom-[-16%] -left-[10%] h-[520px] w-[680px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(176,141,87,0.10),transparent_70%)] blur-3xl" />

        {/* Architectural drafting grid fading away smoothly */}
        <div className="luxury-grid-bg absolute inset-0" />

        {/* Subtle tactile SVG film-grain noise */}
        <svg className="absolute inset-0 h-full w-full opacity-[0.028]" xmlns="http://www.w3.org/2000/svg">
          <filter id="rexora-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.78"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#rexora-grain)" />
        </svg>
      </div>
    </>
  );
};
