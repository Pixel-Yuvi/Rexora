'use client';

import React from 'react';
import { useTheme } from '@/app/providers/ThemeProvider';
import { Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';

export const ThemeToggle: React.FC = () => {
  const { resolvedTheme, setTheme } = useTheme();
  const isLight = resolvedTheme === 'light';
  const nextTheme = isLight ? 'dark' : 'light';
  const nextLabel = isLight ? 'Smoked Walnut (Dark)' : 'Studio Linen (Light)';

  return (
    <Tooltip content={`Switch to ${nextLabel}`}>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setTheme(nextTheme)}
        aria-label={`Switch to ${nextLabel}`}
        className="rounded-full text-muted hover:text-foreground hover:bg-surface-elevated"
      >
        {isLight ? (
          <Moon className="h-4 w-4 text-foreground" />
        ) : (
          <Sun className="h-4 w-4 text-accent-warm" />
        )}
      </Button>
    </Tooltip>
  );
};
