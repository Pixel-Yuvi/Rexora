import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  const navigate = useNavigate();
  const { currentWorkspace } = useWorkspace();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const actions = [
    { title: 'Overview Dashboard', icon: LayoutDashboard, href: `/app/${currentWorkspace.slug}/overview`, category: 'Navigation' },
    { title: 'Content Studio (New Post)', icon: PenSquare, href: `/app/${currentWorkspace.slug}/studio`, category: 'Navigation' },
    { title: 'Content Calendar', icon: Calendar, href: `/app/${currentWorkspace.slug}/calendar`, category: 'Navigation' },
    { title: 'Approval Queue', icon: FileCheck2, href: `/app/${currentWorkspace.slug}/approvals`, category: 'Navigation' },
    { title: 'Connected Social Accounts', icon: Share2, href: `/app/${currentWorkspace.slug}/accounts`, category: 'Navigation' },
    { title: 'Media Library Vault', icon: FolderOpen, href: `/app/${currentWorkspace.slug}/media`, category: 'Navigation' },
    { title: 'Team Directory & Roles', icon: Users2, href: `/app/${currentWorkspace.slug}/team`, category: 'Navigation' },
    { title: 'Team Chat Channels', icon: MessageSquare, href: `/app/${currentWorkspace.slug}/chat`, category: 'Navigation' },
    { title: 'Workspace Settings', icon: Settings, href: `/app/${currentWorkspace.slug}/settings`, category: 'Settings' },
  ];

  const filtered = actions.filter((a) =>
    a.title.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (href: string) => {
    navigate(href);
    onClose();
    setQuery('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-background/80 backdrop-blur-sm animate-in fade-in-0">
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Global Command Palette"
        className="relative w-full max-w-xl rounded-2xl border border-border bg-surface-elevated shadow-2xl overflow-hidden z-10 animate-in zoom-in-95"
      >
        <div className="flex items-center px-4 border-b border-border">
          <Search className="h-4 w-4 text-muted shrink-0 mr-3" />
          <input
            type="text"
            placeholder="Type a command or search screens..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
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

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.length > 0 ? (
            filtered.map((action, i) => {
              const Icon = action.icon;
              return (
                <button
                  key={i}
                  onClick={() => handleSelect(action.href)}
                  className={cn(
                    'flex items-center w-full gap-3 px-3 py-2.5 rounded-lg text-xs font-medium text-foreground text-left transition-colors',
                    'hover:bg-surface-active hover:text-primary focus:bg-surface-active focus:text-primary focus:outline-none'
                  )}
                >
                  <Icon className="h-4 w-4 text-muted" />
                  <span>{action.title}</span>
                  <span className="ml-auto text-[10px] font-mono text-muted/70">{action.category}</span>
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
          <span>Navigate with mouse or keyboard</span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-surface border border-border">ESC</kbd> to close
          </span>
        </div>
      </div>
    </div>
  );
};
