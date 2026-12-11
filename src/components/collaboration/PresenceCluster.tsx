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
      className={`flex items-center space-x-1.5 shrink-0 whitespace-nowrap ${className}`}
      aria-label="Active teammates currently present"
    >
      <div className="flex -space-x-2 overflow-hidden items-center shrink-0">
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
                className="w-7 h-7 rounded-full border-2 border-surface-card object-cover transition-transform group-hover:scale-110 group-hover:z-10 relative"
              />
            ) : (
              <div
                aria-label={user.name}
                className="w-7 h-7 rounded-full border-2 border-surface-card bg-primary/15 text-primary flex items-center justify-center text-[10px] font-bold transition-transform group-hover:scale-110 group-hover:z-10 relative"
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
              className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-surface-card"
              aria-label="Online"
            />
          </div>
        ))}
        {overflowCount > 0 && (
          <div
            className="w-7 h-7 rounded-full bg-surface-muted border-2 border-surface-card flex items-center justify-center text-[10px] font-semibold text-text-muted transition-transform hover:scale-105"
            title={`${overflowCount} more teammates online`}
          >
            +{overflowCount}
          </div>
        )}
      </div>
      <span className="hidden sm:inline-block text-xs text-text-muted">
        <span className="text-emerald-400 font-medium">{activeUsers.length}</span> active
      </span>
    </div>
  );
};
