import React from 'react';

/**
 * Static ambient canvas for the marketing surface.
 *
 * Deliberately CSS-only: the previous backdrop animated three large blurred
 * blobs with JS-driven scroll springs, which cost paint time on every scroll
 * and left the hero dependent on hydration. Nothing here needs JavaScript.
 */
export const MarketingBackdrop: React.FC = () => {
  const embers = [
    { left: '8%', size: 5, color: 'rgba(167,139,250,0.85)', dur: '15s', delay: '0s', dx: '38px' },
    { left: '19%', size: 3, color: 'rgba(52,211,153,0.8)', dur: '19s', delay: '3s', dx: '-26px' },
    { left: '31%', size: 4, color: 'rgba(232,121,249,0.75)', dur: '17s', delay: '6s', dx: '46px' },
    { left: '46%', size: 3, color: 'rgba(34,211,238,0.75)', dur: '21s', delay: '2s', dx: '-34px' },
    { left: '61%', size: 5, color: 'rgba(167,139,250,0.8)', dur: '16s', delay: '8s', dx: '30px' },
    { left: '74%', size: 3, color: 'rgba(52,211,153,0.75)', dur: '20s', delay: '5s', dx: '-42px' },
    { left: '86%', size: 4, color: 'rgba(232,121,249,0.75)', dur: '18s', delay: '10s', dx: '24px' },
  ];

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0 bg-[#08090C]" />
      <div className="mkt-aurora" />
      <div className="absolute -top-[26%] left-1/2 h-[620px] w-[1100px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.14),rgba(16,185,129,0.04)_44%,transparent_72%)] blur-3xl" />
      <div className="absolute right-[-12%] top-[34%] h-[520px] w-[560px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.07),transparent_70%)] blur-3xl" />
      {embers.map((ember) => (
        <span
          key={`${ember.left}-${ember.delay}`}
          className="mkt-ember"
          style={
            {
              left: ember.left,
              width: ember.size,
              height: ember.size,
              background: ember.color,
              boxShadow: `0 0 12px ${ember.color}`,
              '--dur': ember.dur,
              '--delay': ember.delay,
              '--dx': ember.dx,
            } as React.CSSProperties
          }
        />
      ))}
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse 75% 55% at 50% 0%, #000 30%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 75% 55% at 50% 0%, #000 30%, transparent 100%)',
        }}
      />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/30 to-transparent" />
    </div>
  );
};
