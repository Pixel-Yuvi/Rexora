'use client';

import { useEffect, useRef } from 'react';

interface ShortcutHandlers {
  onToggleCommandPalette?: () => void;
  onToggleWorkspaceSwitcher?: () => void;
  onToggleSidebar?: () => void;
  onEscape?: () => void;
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMac =
        typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);
      const modifier = isMac ? e.metaKey : e.ctrlKey || e.metaKey;

      if (modifier && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        handlersRef.current.onToggleCommandPalette?.();
      } else if (modifier && e.key.toLowerCase() === 'w') {
        e.preventDefault();
        handlersRef.current.onToggleWorkspaceSwitcher?.();
      } else if (modifier && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        handlersRef.current.onToggleSidebar?.();
      } else if (e.key === 'Escape') {
        handlersRef.current.onEscape?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
}
