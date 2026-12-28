'use client';

import React from 'react';
import { Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { CustomProfileConfig } from '@/lib/profile-customization';

export interface CharacterProfileCardProps {
  profile: CustomProfileConfig;
  roleLabel?: string;
  onCustomize?: () => void;
  compact?: boolean;
}

export const CharacterProfileCard: React.FC<CharacterProfileCardProps> = ({
  profile,
  roleLabel = 'OWNER',
  onCustomize,
  compact = false,
}) => {
  const initials = (profile.displayName || 'RX')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="rounded-xl border border-border bg-surface overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-surface-elevated/40 px-5 py-3">
        <span className="text-xs font-medium text-muted">
          User Profile
        </span>
        {onCustomize && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onCustomize}
            className="h-8 px-2.5 text-xs gap-1.5"
          >
            <Pencil className="w-3 h-3 text-primary" />
            <span>Edit profile</span>
          </Button>
        )}
      </div>

      <div className={`flex items-center gap-4 ${compact ? 'px-4 py-4' : 'px-5 py-5'}`}>
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-primary/15 text-base font-semibold text-primary">
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={profile.displayName}
              className="h-full w-full object-cover"
            />
          ) : (
            initials || 'R'
          )}
        </div>
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold leading-tight tracking-[-0.01em] text-foreground">
              {profile.displayName}
            </h3>
            <Badge variant="outline" className="text-[11px] font-medium capitalize">
              {roleLabel.toLowerCase()}
            </Badge>
          </div>
          <p className="text-xs text-muted">
            {profile.avatarUrl ? 'Custom avatar image' : 'Syncs to your account when signed in'}
          </p>
        </div>
      </div>
    </div>
  );
};
