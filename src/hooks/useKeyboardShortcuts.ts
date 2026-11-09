import { useEffect } from 'react';

interface ShortcutHandlers {
  onToggleCommandPalette?: () => void;
  onToggleWorkspaceSwitcher?: () => void;
  onToggleSidebar?: () => void;
  onEscape?: () => void;
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const modifier = isMac ? e.metaKey : e.ctrlKey;

      if (modifier && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        handlers.onToggleCommandPalette?.();
      } else if (modifier && e.key.toLowerCase() === 'w') {
        e.preventDefault();
        handlers.onToggleWorkspaceSwitcher?.();
      } else if (modifier && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        handlers.onToggleSidebar?.();
      } else if (e.key === 'Escape') {
        handlers.onEscape?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlers]);
}
