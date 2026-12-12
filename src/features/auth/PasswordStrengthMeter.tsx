'use client';

import * as React from 'react';
import { passwordStrength, PasswordStrengthResult } from '@/lib/password-strength';
import { cn } from '@/lib/utils';

const SCORE_LABELS = ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong'];
const SCORE_COLORS = [
  'bg-danger',
  'bg-danger',
  'bg-amber-500',
  'bg-primary',
  'bg-emerald-500',
];

/**
 * Reusable password-strength indicator. Renders a 5-segment bar plus feedback
 * hints. Uses the dependency-free `passwordStrength` scorer from `@/lib`.
 */
export const PasswordStrengthMeter: React.FC<{ value: string }> = ({ value }) => {
  const result: PasswordStrengthResult = React.useMemo(
    () => passwordStrength(value),
    [value],
  );

  if (!value) return null;

  return (
    <div className="space-y-1.5" data-anime-stagger>
      <div className="flex items-center gap-1" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={cn(
              'h-1 flex-1 rounded-full transition-colors duration-200',
              segment <= result.score ? SCORE_COLORS[result.score] : 'bg-border',
            )}
          />
        ))}
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-muted">
          {SCORE_LABELS[result.score]}
        </span>
      </div>
      {result.feedback.length > 0 && (
        <ul className="space-y-0.5">
          {result.feedback.map((hint) => (
            <li key={hint} className="text-[11px] text-muted flex items-start gap-1.5">
              <span className="text-primary mt-0.5" aria-hidden="true">
                •
              </span>
              {hint}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
