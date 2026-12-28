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
      <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between gap-3 border-b border-border bg-background/95 px-4 md:px-6">
        {/* Left: Workspace Switcher + Breadcrumbs */}
        <div className="flex min-w-0 flex-1 items-center gap-2.5 overflow-hidden">
          <div className="min-w-0 shrink">
            <WorkspaceSwitcher />
          </div>
          <div className="hidden h-4 w-px shrink-0 bg-border xl:block" />
          <div className="hidden min-w-0 flex-1 xl:block">
            <Breadcrumbs />
          </div>
        </div>

        {/* Center: Search trigger + presence */}
        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Search"
            aria-keyshortcuts="Control+K Meta+K"
            className="flex h-8 w-36 xl:w-52 items-center justify-between rounded-lg border border-border bg-surface px-2.5 xl:px-3 text-xs text-muted hover:border-border-focus/50 hover:text-foreground transition-colors whitespace-nowrap"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Search</span>
            </span>
            <kbd className="rounded border border-border bg-surface-elevated px-1.5 py-0.5 font-mono text-[11px] leading-none text-muted">
              ⌘K
            </kbd>
          </button>

          <div className="hidden xl:block">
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
        </div>

        {/* Right: Quiet demo note + single primary action + utilities */}
        <div className="flex shrink-0 items-center gap-2">
          {authMode === 'demo_sandbox' && (
            <button
              type="button"
              onClick={() => router.push('/login')}
              title="Viewing sample demo workspace — click to sign in"
              className="hidden xl:inline-flex items-center rounded-md border border-border bg-surface px-2 py-1 text-xs text-muted hover:text-foreground transition-colors whitespace-nowrap"
            >
              Demo sandbox
            </button>
          )}

          {headerAction || (
            <Button
              size="sm"
              onClick={() => router.push(`/app/${currentWorkspace.slug}/studio`)}
              className="gap-1.5 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              <span className="hidden sm:inline">Create post</span>
            </Button>
          )}

          <ThemeToggle />

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setNotificationsOpen(true)}
            className="relative text-muted hover:text-foreground hover:bg-surface-elevated"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" strokeWidth={1.5} />
            {unreadCount > 0 && (
              <span
                className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary"
                aria-hidden="true"
              />
            )}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Open user menu"
              className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span
                title={displayName}
                className="flex h-8 w-8 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-border bg-surface-elevated text-xs font-medium text-foreground"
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
                <div className="flex flex-col space-y-0.5">
                  <p className="text-xs font-medium text-foreground">{displayName}</p>
                  <p className="font-mono text-[11px] text-muted">{displayEmail}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setProfileModalOpen(true)}>
                Edit profile
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => router.push(`/app/${currentWorkspace.slug}/settings`)}
              >
                Settings
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push('/login')}>
                {authMode === 'demo_sandbox' ? 'Sign in' : 'Switch account'}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-danger focus:text-danger cursor-pointer"
                onClick={async () => {
                  await signOut();
                  router.push('/login');
                }}
              >
                Sign out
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
