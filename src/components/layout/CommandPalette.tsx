'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import {
  Search,
  LayoutDashboard,
  Calendar,
  PenSquare,
  FileCheck2,
  Share2,
  FolderOpen,
  Users2,
  MessageSquare,
  Settings,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ open, onClose }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const router = useRouter();
  const { currentWorkspace } = useWorkspace();
  const inputRef = useRef<HTMLInputElement>(null);
  const previousActiveElementRef = useRef<HTMLElement | null>(null);

  const actions = [
    {
      title: 'Overview Dashboard',
      icon: LayoutDashboard,
      href: `/app/${currentWorkspace.slug}/overview`,
      category: 'Navigation',
    },
    {
      title: 'Content Studio (New Post)',
      icon: PenSquare,
      href: `/app/${currentWorkspace.slug}/studio`,
      category: 'Navigation',
    },
    {
      title: 'Content Calendar',
      icon: Calendar,
      href: `/app/${currentWorkspace.slug}/calendar`,
      category: 'Navigation',
    },
    {
      title: 'Approval Queue',
      icon: FileCheck2,
      href: `/app/${currentWorkspace.slug}/approvals`,
      category: 'Navigation',
    },
    {
      title: 'Connected Social Accounts',
      icon: Share2,
      href: `/app/${currentWorkspace.slug}/accounts`,
      category: 'Navigation',
    },
    {
      title: 'Media Library Vault',
      icon: FolderOpen,
      href: `/app/${currentWorkspace.slug}/media`,
      category: 'Navigation',
    },
    {
      title: 'Team Directory & Roles',
      icon: Users2,
      href: `/app/${currentWorkspace.slug}/team`,
      category: 'Navigation',
    },
    {
      title: 'Team Chat Channels',
      icon: MessageSquare,
      href: `/app/${currentWorkspace.slug}/chat`,
      category: 'Navigation',
    },
    {
      title: 'Workspace Settings',
      icon: Settings,
      href: `/app/${currentWorkspace.slug}/settings`,
      category: 'Settings',
    },
  ];

  const filtered = actions.filter((a) => a.title.toLowerCase().includes(query.toLowerCase()));

  useEffect(() => {
    if (open) {
      previousActiveElementRef.current = document.activeElement as HTMLElement | null;
      setSelectedIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());

      const handleGlobalEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          onClose();
        }
      };
      window.addEventListener('keydown', handleGlobalEscape);
      return () => window.removeEventListener('keydown', handleGlobalEscape);
    } else {
      previousActiveElementRef.current?.focus();
    }
  }, [open, onClose]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleSelect = (href: string) => {
    router.push(href);
    onClose();
    setQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0,
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[selectedIndex]) {
        handleSelect(filtered[selectedIndex].href);
      }
    }
  };

  if (!open) return null;

  const content = (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-background/80 backdrop-blur-sm"
      onKeyDown={handleKeyDown}
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Global Command Palette"
        className="relative w-full max-w-xl rounded-2xl border border-border bg-surface-elevated shadow-2xl overflow-hidden z-10"
      >
        <div className="flex items-center px-4 border-b border-border">
          <Search className="h-4 w-4 text-muted shrink-0 mr-3" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Type a command or search screens..."
            aria-label="Search navigation commands and workspaces"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-12 w-full bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 rounded-md text-muted hover:text-foreground"
            aria-label="Close command palette"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          role="listbox"
          aria-label="Available commands"
          className="max-h-80 overflow-y-auto p-2 space-y-1"
        >
          {filtered.length > 0 ? (
            filtered.map((action, i) => {
              const Icon = action.icon;
              const isSelected = selectedIndex === i;
              return (
                <button
                  key={i}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(action.href)}
                  onMouseEnter={() => setSelectedIndex(i)}
                  className={cn(
                    'flex items-center w-full gap-3 px-3 py-2.5 rounded-lg text-xs font-medium text-foreground text-left transition-colors',
                    isSelected
                      ? 'bg-surface-active text-primary ring-1 ring-primary/40'
                      : 'hover:bg-surface-active hover:text-primary focus:bg-surface-active focus:text-primary focus:outline-none',
                  )}
                >
                  <Icon className={cn('h-4 w-4', isSelected ? 'text-primary' : 'text-muted')} />
                  <span>{action.title}</span>
                  <span className="ml-auto text-[10px] font-mono text-muted/70">
                    {action.category}
                  </span>
                </button>
              );
            })
          ) : (
            <div className="py-8 text-center text-xs text-muted">
              No matching destinations found for "{query}"
            </div>
          )}
        </div>

        <div className="px-4 py-2 bg-surface/40 border-t border-border flex items-center justify-between text-[11px] font-mono text-muted">
          <span>Navigate with ↑ / ↓ arrows, Enter to select</span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-surface border border-border">ESC</kbd> to
            close
          </span>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
};
