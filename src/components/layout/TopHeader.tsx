import React, { useState } from 'react';
import { WorkspaceSwitcher } from './WorkspaceSwitcher';
import { Breadcrumbs } from './Breadcrumbs';
import { ThemeToggle } from './ThemeToggle';
import { CommandPalette } from './CommandPalette';
import { Search, Bell, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown';
import { useNavigate } from 'react-router-dom';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { PresenceCluster } from '@/components/collaboration/PresenceCluster';
import { NotificationCenterDrawer } from '@/components/collaboration/NotificationCenterDrawer';
import { useNotifications } from '@/hooks/useNotifications';

export interface TopHeaderProps {
  onToggleSidebar?: () => void;
  headerAction?: React.ReactNode;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ headerAction }) => {
  const [commandOpen, setCommandOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const navigate = useNavigate();
  const { currentWorkspace } = useWorkspace();
  const { unreadCount } = useNotifications(currentWorkspace.id);

  useKeyboardShortcuts({
    onToggleCommandPalette: () => setCommandOpen((prev) => !prev),
  });

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-border bg-background/85 px-4 md:px-6 backdrop-blur-md transition-colors">
        {/* Left Section: Workspace Switcher + Breadcrumbs */}
        <div className="flex items-center gap-4">
          <WorkspaceSwitcher />
          <div className="hidden sm:block h-4 w-px bg-border" />
          <div className="hidden sm:block">
            <Breadcrumbs />
          </div>
        </div>

        {/* Center: Command Palette Trigger & Realtime Presence */}
        <div className="hidden lg:flex items-center gap-4">
          <button
            onClick={() => setCommandOpen(true)}
            aria-label="Search everything"
            aria-keyshortcuts="Control+K Meta+K"
            className="flex h-9 w-64 items-center justify-between rounded-lg border border-border bg-surface px-3 text-xs text-muted hover:border-primary/40 hover:bg-surface-elevated transition-colors"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5" />
              <span>Search everything...</span>
            </span>
            <kbd className="rounded bg-surface-elevated px-1.5 py-0.5 text-[10px] font-mono font-medium text-muted border border-border">
              ⌘K
            </kbd>
          </button>

          <PresenceCluster channelName={`workspace:${currentWorkspace.id}`} />
        </div>

        {/* Right Section: Header Action + Theme + Notifications + User Avatar */}
        <div className="flex items-center gap-2 sm:gap-3">
          {headerAction || (
            <Button
              size="sm"
              onClick={() => navigate(`/app/${currentWorkspace.slug}/studio`)}
              className="gap-1.5 shadow-sm"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Create Post</span>
            </Button>
          )}

          <ThemeToggle />

          {/* Notifications Trigger */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setNotificationsOpen(true)}
            className="relative text-muted hover:text-foreground hover:bg-surface-elevated"
            aria-label="View notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
            )}
          </Button>

          {/* User Profile Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Open user profile menu"
              className="focus:outline-none rounded-full ring-offset-background focus:ring-2 focus:ring-primary focus:ring-offset-2"
            >
              <Avatar
                fallback="SJ"
                size="sm"
                className="cursor-pointer ring-1 ring-border hover:ring-primary/50 transition-all"
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-xs font-semibold text-foreground">Sarah Jenkins</p>
                  <p className="text-[10px] text-muted font-mono">sarah@summitagency.com</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate('/settings/profile')}>
                Profile Settings
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate('/settings/security')}>
                Security & 2FA
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate(`/app/${currentWorkspace.slug}/settings`)}>
                Workspace Configuration
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-danger focus:text-danger cursor-pointer"
                onClick={() => {
                  alert('Session signed out.');
                }}
              >
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
      <NotificationCenterDrawer
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        workspaceId={currentWorkspace.id}
      />
    </>
  );
};
