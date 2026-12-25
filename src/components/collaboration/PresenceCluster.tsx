'use client';

import React from 'react';
import { usePresence, PresenceUser } from '../../hooks/usePresence';

interface PresenceClusterProps {
  channelName: string;
  maxDisplay?: number;
  currentUser?: Partial<PresenceUser>;
  className?: string;
}

export const PresenceCluster: React.FC<PresenceClusterProps> = ({
  channelName,
  maxDisplay = 3,
  currentUser,
  className = '',
}) => {
  const { activeUsers } = usePresence(channelName, currentUser);

  if (activeUsers.length === 0) return null;

  const displayUsers = activeUsers.slice(0, maxDisplay);
  const overflowCount = Math.max(0, activeUsers.length - maxDisplay);

  return (
    <div
      className={`flex items-center gap-2 shrink-0 whitespace-nowrap ${className}`}
      aria-label="Active teammates currently present"
    >
      <div className="flex items-center gap-1 shrink-0">
        {displayUsers.map((user) => (
          <div
            key={user.userId}
            className="relative group cursor-pointer inline-block"
            title={`${user.name}${user.activeSection ? ` (${user.activeSection})` : ''}`}
          >
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-7 h-7 rounded-full border border-border object-cover transition-transform group-hover:scale-105 group-hover:z-10 relative"
              />
            ) : (
              <div
                aria-label={user.name}
                className="w-7 h-7 rounded-full border border-border bg-surface text-foreground flex items-center justify-center text-[10px] font-semibold shadow-sm transition-transform group-hover:scale-105 group-hover:z-10 relative"
              >
                {user.name
                  .split(' ')
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase() ?? '')
                  .join('') || 'M'}
              </div>
            )}
            <span
              className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-success ring-2 ring-background"
              aria-label="Online"
            />
          </div>
        ))}
        {overflowCount > 0 && (
          <div
            className="w-7 h-7 rounded-full bg-surface-active border border-border flex items-center justify-center text-[10px] font-semibold text-muted transition-transform hover:scale-105"
            title={`${overflowCount} more teammates online`}
          >
            +{overflowCount}
          </div>
        )}
      </div>
      <span className="hidden sm:inline-block text-xs text-muted">
        <span className="text-foreground font-semibold">{activeUsers.length}</span> active
      </span>
    </div>
  );
};
