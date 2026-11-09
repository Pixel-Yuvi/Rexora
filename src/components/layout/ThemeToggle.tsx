import React from 'react';
import { useTheme } from '@/app/providers/ThemeProvider';
import { Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';

export const ThemeToggle: React.FC = () => {
  const { resolvedTheme, toggleTheme } = useTheme();

  return (
    <Tooltip content={`Switch to ${resolvedTheme === 'dark' ? 'Light' : 'Dark'} Mode`}>
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleTheme}
        aria-label="Toggle theme mode"
        className="text-muted hover:text-foreground hover:bg-surface-elevated"
      >
        {resolvedTheme === 'dark' ? (
          <Sun className="h-4 w-4 text-warning" />
        ) : (
          <Moon className="h-4 w-4 text-foreground" />
        )}
      </Button>
    </Tooltip>
  );
};
