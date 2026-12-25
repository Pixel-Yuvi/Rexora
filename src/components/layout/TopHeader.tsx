'use client';

import React, { useState } from 'react';
import { WorkspaceSwitcher } from './WorkspaceSwitcher';
import { Breadcrumbs } from './Breadcrumbs';
import { ThemeToggle } from './ThemeToggle';
import { CommandPalette } from './CommandPalette';
import { Search, Bell, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown';
import { useRouter } from 'next/navigation';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { useAuth } from '@/app/providers/AuthProvider';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { PresenceCluster } from '@/components/collaboration/PresenceCluster';
import { NotificationCenterDrawer } from '@/components/collaboration/NotificationCenterDrawer';
import { useNotifications } from '@/hooks/useNotifications';
import { Badge } from '@/components/ui/badge';
import { useProfileCustomization } from '@/lib/profile-customization';
import { ProfileCustomizerModal } from '@/components/profile/ProfileCustomizerModal';

export interface TopHeaderProps {
  onToggleSidebar?: () => void;
  headerAction?: React.ReactNode;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ headerAction }) => {
  const [commandOpen, setCommandOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const router = useRouter();
  const { currentWorkspace } = useWorkspace();
  const { user, authMode, signOut } = useAuth();
  const { unreadCount } = useNotifications(currentWorkspace.id);
  const { getProfile } = useProfileCustomization();
  const profileKey = user?.id || 'usr_owner';
  const customProfile = getProfile(
    profileKey,
    user?.fullName || (authMode === 'demo_sandbox' ? 'Demo Owner' : 'Member'),
    user?.avatarUrl,
  );
  const displayName = customProfile.displayName || user?.fullName || 'Member';
  const displayEmail = user?.email || (authMode === 'demo_sandbox' ? 'owner@example.com' : '');
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  useKeyboardShortcuts({
    onToggleCommandPalette: () => setCommandOpen((prev) => !prev),
  });

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between gap-3 border-b border-border/80 bg-background/80 px-4 md:px-6 backdrop-blur-xl transition-colors">
        {/* Left Section: Workspace Switcher + Breadcrumbs */}
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <WorkspaceSwitcher />
          <div className="hidden sm:block h-4 w-px shrink-0 bg-border" />
          <div className="hidden xl:block min-w-0 max-w-[240px] truncate">
            <Breadcrumbs />
          </div>
        </div>

        {/* Center: Command Palette Trigger & Realtime Presence */}
        <div className="hidden lg:flex shrink-0 items-center gap-3">
          <button
            onClick={() => setCommandOpen(true)}
            aria-label="Search everything"
            aria-keyshortcuts="Control+K Meta+K"
            className="flex h-9 w-48 xl:w-56 items-center justify-between rounded-full border border-border/80 bg-surface/80 px-3.5 text-xs text-muted hover:border-primary/40 hover:bg-surface-elevated transition-all whitespace-nowrap"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5" />
              <span>Search everything...</span>
            </span>
            <kbd className="rounded bg-surface-elevated px-1.5 py-0.5 text-[10px] font-mono font-medium text-muted border border-border">
              ⌘K
            </kbd>
          </button>

          <PresenceCluster
            channelName={`workspace:${currentWorkspace.id}`}
            currentUser={
              authMode === 'authenticated' && user
                ? {
                    userId: user.id,
                    name: displayName,
                    avatar: user.avatarUrl || '',
                    role: currentWorkspace.role,
                    activeSection: 'Workspace',
                  }
                : undefined
            }
          />
        </div>

        {/* Right Section: Sandbox Indicator + Header Action + Theme + Notifications + User Avatar */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {authMode === 'demo_sandbox' && (
            <button
              type="button"
              onClick={() => router.push('/login')}
              title="Viewing Interactive Demo Sandbox — click to Sign In"
              className="hidden md:inline-flex items-center shrink-0"
            >
              <Badge
                variant="outline"
                className="text-[10px] font-mono whitespace-nowrap border-border bg-surface-elevated text-muted hover:text-foreground"
              >
                SANDBOX MODE
              </Badge>
            </button>
          )}

          {headerAction || (
            <Button
              size="sm"
              onClick={() => router.push(`/app/${currentWorkspace.slug}/studio`)}
              className="gap-1.5 shadow-sm whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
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
              <span
                title={displayName}
                className="flex h-8 w-8 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-border bg-primary/15 text-xs font-semibold text-primary"
              >
                {customProfile.avatarUrl ? (
                  <img
                    src={customProfile.avatarUrl}
                    alt={displayName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials || 'R'
                )}
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-xs font-semibold text-foreground">{displayName}</p>
                  <p className="text-[10px] text-muted font-mono">{displayEmail}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setProfileModalOpen(true)}>
                Edit Profile
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => router.push(`/app/${currentWorkspace.slug}/settings`)}
              >
                Profile &amp; Workspace Settings
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push('/login')}>
                {authMode === 'demo_sandbox' ? 'Sign In with Account' : 'Switch Account'}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-danger focus:text-danger cursor-pointer"
                onClick={async () => {
                  await signOut();
                  router.push('/login');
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
      <ProfileCustomizerModal
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        profileId={user?.id || 'usr_owner'}
      />
    </>
  );
};
