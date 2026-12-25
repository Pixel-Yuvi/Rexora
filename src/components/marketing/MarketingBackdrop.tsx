import React from 'react';

/**
 * Quiet sunlit alabaster backdrop (Studio Linen light / Smoked Walnut dark).
 * Pure CSS, zero grids, zero floating particles, zero neon halos.
 */
export const MarketingBackdrop: React.FC = () => {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0 bg-background" />
      <div className="mkt-sunwash" />
    </div>
  );
};
