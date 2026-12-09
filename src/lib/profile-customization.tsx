'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type DiscordStatus = 'online' | 'idle' | 'dnd' | 'streaming';
export type BannerPresetId =
  | 'emerald-crimson'
  | 'amoled-matrix'
  | 'crimson-flare'
  | 'sage-aurora'
  | 'midnight-orbit'
  | 'custom';
export type AvatarEffectId =
  | 'emerald-crimson-ring'
  | 'emerald-pulse'
  | 'crimson-halo'
  | 'sage-hairline'
  | 'none';

export interface CustomProfileConfig {
  id: string;
  displayName: string;
  handle: string;
  bio: string;
  status: DiscordStatus;
  statusText: string;
  avatarUrl: string;
  bannerPreset: BannerPresetId;
  customBannerUrl?: string;
  avatarEffect: AvatarEffectId;
  bannerAnimated: boolean;
}

export const AVATAR_PRESETS: Array<{ id: string; label: string; url: string }> = [
  {
    id: 'av-yuvraj',
    label: 'Rexora Emerald',
    url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=180&auto=format&fit=crop&q=80',
  },
  {
    id: 'av-utkarsh',
    label: 'Creator Lens',
    url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=180&auto=format&fit=crop&q=80',
  },
  {
    id: 'av-kshitij',
    label: 'Studio Lead',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=180&auto=format&fit=crop&q=80',
  },
  {
    id: 'av-adhyayan',
    label: 'Growth Analyst',
    url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=180&auto=format&fit=crop&q=80',
  },
  {
    id: 'av-obsidian',
    label: 'Obsidian Mark',
    url: "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%2322c55e'/%3E%3Cstop offset='100%25' stop-color='%23ef4444'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='120' height='120' fill='%23050608'/%3E%3Ccircle cx='60' cy='46' r='20' fill='url(%23g)'/%3E%3Cpath d='M26 106c6-20 22-30 34-30s28 10 34 30' fill='url(%23g)' opacity='0.85'/%3E%3C/svg%3E",
  },
  {
    id: 'av-neon',
    label: 'Cyber Dual',
    url: "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' fill='%23000000'/%3E%3Cpolygon points='60,18 98,86 22,86' fill='none' stroke='%2322c55e' stroke-width='6'/%3E%3Ccircle cx='60' cy='64' r='14' fill='%23ef4444'/%3E%3C/svg%3E",
  },
];

export const BANNER_PRESETS: Array<{
  id: Exclude<BannerPresetId, 'custom'>;
  label: string;
  gradientStyle: string;
  accentLabel: string;
}> = [
  {
    id: 'emerald-crimson',
    label: 'Green × Red Plasma',
    gradientStyle:
      'linear-gradient(125deg, #052e16 0%, #22c55e 32%, #090a0d 54%, #ef4444 82%, #450a0a 100%)',
    accentLabel: 'Dual Nitro Wave',
  },
  {
    id: 'amoled-matrix',
    label: 'AMOLED Circuit',
    gradientStyle:
      'linear-gradient(135deg, #000000 0%, #0b2419 45%, #19070a 80%, #000000 100%)',
    accentLabel: 'True Black + Rim',
  },
  {
    id: 'crimson-flare',
    label: 'Crimson Eclipse',
    gradientStyle:
      'linear-gradient(120deg, #160507 0%, #b91c1c 45%, #ef4444 75%, #090a0d 100%)',
    accentLabel: 'Red Pulse',
  },
  {
    id: 'sage-aurora',
    label: 'Sage Horizon',
    gradientStyle:
      'linear-gradient(120deg, #071310 0%, #3b825b 48%, #6fa397 80%, #0b1116 100%)',
    accentLabel: 'Muted Sage',
  },
  {
    id: 'midnight-orbit',
    label: 'Midnight Slate',
    gradientStyle:
      'linear-gradient(125deg, #0b101b 0%, #1e293b 45%, #334155 75%, #090a0d 100%)',
    accentLabel: 'Slate Minimal',
  },
];

export const AVATAR_EFFECT_OPTIONS: Array<{ id: AvatarEffectId; label: string }> = [
  { id: 'emerald-crimson-ring', label: 'Green × Red Nitro' },
  { id: 'emerald-pulse', label: 'Emerald Pulse' },
  { id: 'crimson-halo', label: 'Crimson Halo' },
  { id: 'sage-hairline', label: 'Sage Ring' },
  { id: 'none', label: 'No Frame' },
];

export const DEFAULT_PROFILES: Record<string, CustomProfileConfig> = {
  usr_yuvraj: {
    id: 'usr_yuvraj',
    displayName: 'Yuvraj',
    handle: '@yuvraj',
    bio: 'Owner · Short-form clipping, local FFmpeg pipelines & cross-channel launch ops.',
    status: 'online',
    statusText: 'Cutting 9:16 shorts in WASM',
    avatarUrl: AVATAR_PRESETS[0]!.url,
    bannerPreset: 'emerald-crimson',
    avatarEffect: 'emerald-crimson-ring',
    bannerAnimated: true,
  },
  usr_utkarsh: {
    id: 'usr_utkarsh',
    displayName: 'Utkarsh',
    handle: '@utkarsh',
    bio: 'Admin · Motion graphics choreography, xfade reels & workspace governance.',
    status: 'streaming',
    statusText: 'Rendering motion reels',
    avatarUrl: AVATAR_PRESETS[1]!.url,
    bannerPreset: 'amoled-matrix',
    avatarEffect: 'emerald-pulse',
    bannerAnimated: true,
  },
  usr_kshitij: {
    id: 'usr_kshitij',
    displayName: 'Kshitij',
    handle: '@kshitij',
    bio: 'Editor · Multi-network scheduling, subtitle chasing & campaign hooks.',
    status: 'idle',
    statusText: 'Reviewing November calendar',
    avatarUrl: AVATAR_PRESETS[2]!.url,
    bannerPreset: 'sage-aurora',
    avatarEffect: 'sage-hairline',
    bannerAnimated: true,
  },
  usr_adhyayan: {
    id: 'usr_adhyayan',
    displayName: 'Adhyayan',
    handle: '@adhyayan',
    bio: 'Analyst · Reach velocity, retention cohorts & export attribution.',
    status: 'dnd',
    statusText: 'Auditing weekly telemetry',
    avatarUrl: AVATAR_PRESETS[3]!.url,
    bannerPreset: 'crimson-flare',
    avatarEffect: 'crimson-halo',
    bannerAnimated: true,
  },
};

const STORAGE_KEY = 'rexora_discord_profiles_v1';

interface ProfileContextValue {
  activeProfileId: string;
  profiles: Record<string, CustomProfileConfig>;
  getProfile: (id?: string, fallbackName?: string, fallbackAvatar?: string) => CustomProfileConfig;
  updateProfile: (id: string, patch: Partial<CustomProfileConfig>) => void;
  setActiveProfileId: (id: string) => void;
}

const ProfileContext = createContext<ProfileContextValue | undefined>(undefined);

export function ProfileCustomizationProvider({ children }: { children: React.ReactNode }) {
  const [activeProfileId, setActiveProfileId] = useState('usr_yuvraj');
  const [profiles, setProfiles] = useState<Record<string, CustomProfileConfig>>(DEFAULT_PROFILES);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, CustomProfileConfig>;
        setProfiles((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const updateProfile = (id: string, patch: Partial<CustomProfileConfig>) => {
    setProfiles((prev) => {
      const base = prev[id] ?? {
        ...DEFAULT_PROFILES.usr_yuvraj!,
        id,
      };
      const next = {
        ...prev,
        [id]: { ...base, ...patch, id },
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  };

  const getProfile = (id = 'usr_yuvraj', fallbackName?: string, fallbackAvatar?: string): CustomProfileConfig => {
    const found = profiles[id];
    if (found) return found;
    return {
      ...DEFAULT_PROFILES.usr_yuvraj!,
      id,
      displayName: fallbackName || 'Yuvraj',
      handle: `@${(fallbackName || 'yuvraj').toLowerCase().replace(/[^a-z0-9]+/g, '')}`,
      avatarUrl: fallbackAvatar || AVATAR_PRESETS[0]!.url,
    };
  };

  return (
    <ProfileContext.Provider
      value={{ activeProfileId, profiles, getProfile, updateProfile, setActiveProfileId }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfileCustomization() {
  const ctx = useContext(ProfileContext);
  if (!ctx) {
    throw new Error('useProfileCustomization must be used within ProfileCustomizationProvider');
  }
  return ctx;
}
