'use client';

import React from 'react';
import { Pencil, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  BANNER_PRESETS,
  type AvatarEffectId,
  type CustomProfileConfig,
  type DiscordStatus,
} from '@/lib/profile-customization';

const STATUS_DOT: Record<DiscordStatus, { color: string; label: string }> = {
  online: { color: 'bg-emerald-500', label: 'Online' },
  idle: { color: 'bg-amber-400', label: 'Idle' },
  dnd: { color: 'bg-red-500', label: 'Do Not Disturb' },
  streaming: { color: 'bg-primary', label: 'Live Studio' },
};

export function getAvatarFrameStyle(effect: AvatarEffectId): React.CSSProperties {
  switch (effect) {
    case 'emerald-crimson-ring':
      return {
        background: 'conic-gradient(from 0deg, #22c55e, #ef4444, #22c55e)',
        padding: '3px',
      };
    case 'emerald-pulse':
      return {
        background: 'linear-gradient(135deg, #22c55e, #10b981)',
        padding: '3px',
      };
    case 'crimson-halo':
      return {
        background: 'linear-gradient(135deg, #ef4444, #f97316)',
        padding: '3px',
      };
    case 'sage-hairline':
      return {
        background: 'var(--color-primary)',
        padding: '2px',
      };
    case 'none':
    default:
      return { padding: '0px' };
  }
}

export interface DiscordProfileCardProps {
  profile: CustomProfileConfig;
  roleLabel?: string;
  onCustomize?: () => void;
  compact?: boolean;
}

export const DiscordProfileCard: React.FC<DiscordProfileCardProps> = ({
  profile,
  roleLabel = 'OWNER',
  onCustomize,
  compact = false,
}) => {
  const bannerPreset =
    BANNER_PRESETS.find((b) => b.id === profile.bannerPreset) ?? BANNER_PRESETS[0]!;
  const hasCustomBanner = profile.bannerPreset === 'custom' && Boolean(profile.customBannerUrl);
  const statusMeta = STATUS_DOT[profile.status] ?? STATUS_DOT.online;

  return (
    <div className="rounded-xl border border-border bg-surface overflow-hidden">
      {/* Animated Discord-style Banner Header */}
      <div
        className={`relative w-full overflow-hidden ${compact ? 'h-24' : 'h-32'} ${
          profile.bannerAnimated ? 'discord-banner-animated' : ''
        }`}
        style={
          hasCustomBanner
            ? {
                backgroundImage: `url(${profile.customBannerUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }
            : { backgroundImage: bannerPreset.gradientStyle }
        }
      >
        {profile.bannerAnimated && (
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-30 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(circle at 20% 35%, rgba(255,255,255,0.28) 1px, transparent 1px), radial-gradient(circle at 75% 65%, rgba(255,255,255,0.2) 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent" />

        {onCustomize && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onCustomize}
            className="absolute top-3 right-3 h-8 px-2.5 text-xs gap-1.5 bg-background/80 backdrop-blur-sm border-border hover:bg-background"
          >
            <Pencil className="w-3 h-3 text-primary" />
            <span>Customize Profile &amp; Banner</span>
          </Button>
        )}
      </div>

      {/* Avatar + Profile Details */}
      <div className="px-5 pb-5">
        <div className="flex items-end justify-between gap-4 -mt-10 relative z-10 mb-3">
          <div className="relative inline-block">
            <div
              className={`rounded-full overflow-hidden ${
                profile.bannerAnimated && profile.avatarEffect === 'emerald-crimson-ring'
                  ? 'discord-frame-spin'
                  : ''
              }`}
              style={getAvatarFrameStyle(profile.avatarEffect)}
            >
              <div className="h-20 w-20 rounded-full overflow-hidden bg-surface border-2 border-surface">
                <img
                  src={profile.avatarUrl}
                  alt={profile.displayName}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            <span
              title={statusMeta.label}
              className={`absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-surface ${statusMeta.color}`}
            />
          </div>

          <div className="flex items-center gap-2 pb-1">
            <Badge variant="outline" className="text-[10px] font-mono">
              {roleLabel}
            </Badge>
            <Badge
              variant="outline"
              className="text-[10px] font-mono border-primary/35 text-primary gap-1"
            >
              <Sparkles className="w-2.5 h-2.5" />
              {statusMeta.label}
            </Badge>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline gap-2 flex-wrap">
            <h3 className="font-heading text-lg font-bold text-foreground leading-none">
              {profile.displayName}
            </h3>
            <span className="text-xs font-mono text-muted">{profile.handle}</span>
          </div>

          {profile.statusText && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-elevated border border-border text-xs font-mono text-foreground">
              <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.color}`} />
              <span>{profile.statusText}</span>
            </div>
          )}

          <p className="text-xs text-muted leading-relaxed">{profile.bio}</p>
        </div>
      </div>
    </div>
  );
};
