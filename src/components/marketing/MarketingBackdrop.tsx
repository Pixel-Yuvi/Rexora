import React from 'react';

/**
 * Quiet Night Grove / Day Grove ambient wash.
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
