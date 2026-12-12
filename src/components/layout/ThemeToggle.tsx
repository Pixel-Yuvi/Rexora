'use client';

import React from 'react';
import { useTheme } from '@/app/providers/ThemeProvider';
import type { ResolvedTheme } from '@/types/theme';
import { Sun, Moon, Contrast } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';

export const ThemeToggle: React.FC = () => {
  const { resolvedTheme, toggleTheme } = useTheme();
  // Mirrors the cycle in ThemeProvider.toggleTheme.
  const NEXT_THEME: Record<ResolvedTheme, string> = {
    dark: 'Luxury Noir',
    luxury: 'AMOLED Black',
    amoled: 'Studio Light',
    light: 'Obsidian Dark',
  };
  const nextLabel = NEXT_THEME[resolvedTheme];

  return (
    <Tooltip content={`Switch to ${nextLabel} Mode`}>
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleTheme}
        aria-label="Toggle theme mode"
        className="text-muted hover:text-foreground hover:bg-surface-elevated"
      >
        {resolvedTheme === 'light' ? (
          <Moon className="h-4 w-4 text-foreground" />
        ) : resolvedTheme === 'amoled' ? (
          <Sun className="h-4 w-4 text-warning" />
        ) : (
          <Contrast className="h-4 w-4 text-primary" />
        )}
      </Button>
    </Tooltip>
  );
};
