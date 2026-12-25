'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { isCharacterId, type CharacterId } from '@/lib/character-avatars';

export interface CustomProfileConfig {
  id: string;
  displayName: string;
  avatarUrl?: string;
  characterId: CharacterId;
}

const DEFAULT_PROFILES: Record<string, CustomProfileConfig> = {
  usr_owner: { id: 'usr_owner', displayName: 'the owner', characterId: 'dragon' },
  usr_utkarsh: { id: 'usr_utkarsh', displayName: 'Utkarsh', characterId: 'fox' },
  usr_kshitij: { id: 'usr_kshitij', displayName: 'Kshitij', characterId: 'owl' },
  usr_adhyayan: { id: 'usr_adhyayan', displayName: 'Adhyayan', characterId: 'cat' },
};

const STORAGE_KEY = 'rexora_character_profiles_v1';

export function isSafeAvatarUrl(url: string | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

interface ProfileContextValue {
  profiles: Record<string, CustomProfileConfig>;
  getProfile: (id?: string, fallbackName?: string, fallbackAvatarUrl?: string) => CustomProfileConfig;
  updateProfile: (
    id: string,
    patch: Partial<Pick<CustomProfileConfig, 'displayName' | 'characterId' | 'avatarUrl'>>,
  ) => void;
}

const ProfileContext = createContext<ProfileContextValue | undefined>(undefined);

function normalizeProfile(
  value: Partial<CustomProfileConfig> | undefined,
  id: string,
  fallbackName?: string,
  fallbackAvatarUrl?: string,
): CustomProfileConfig {
  const rawName = (value?.displayName || fallbackName || 'Member').trim();
  const candidateAvatar = value?.avatarUrl || fallbackAvatarUrl;
  return {
    id,
    displayName: rawName.slice(0, 40) || 'Member',
    avatarUrl: isSafeAvatarUrl(candidateAvatar) ? candidateAvatar!.trim() : undefined,
    characterId: isCharacterId(value?.characterId) ? value.characterId : 'fox',
  };
}

export function ProfileCustomizationProvider({ children }: { children: React.ReactNode }) {
  const [profiles, setProfiles] = useState<Record<string, CustomProfileConfig>>(DEFAULT_PROFILES);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Record<string, Partial<CustomProfileConfig>>;
      const stored: Record<string, CustomProfileConfig> = {};
      for (const [id, value] of Object.entries(parsed)) {
        stored[id] = normalizeProfile(value, id);
      }
      if (Object.keys(stored).length > 0) {
        setProfiles((prev) => ({ ...prev, ...stored }));
      }
    } catch {
      // Ignore broken storage. Defaults stay active.
    }
  }, []);

  const updateProfile = (
    id: string,
    patch: Partial<Pick<CustomProfileConfig, 'displayName' | 'characterId' | 'avatarUrl'>>,
  ) => {
    setProfiles((prev) => {
      const base = prev[id] ?? normalizeProfile(undefined, id);
      const next = { ...prev, [id]: normalizeProfile({ ...base, ...patch }, id) };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors.
      }
      return next;
    });
  };

  const getProfile = (
    id = 'usr_owner',
    fallbackName?: string,
    fallbackAvatarUrl?: string,
  ): CustomProfileConfig => {
    const found = profiles[id];
    if (found) {
      return {
        ...found,
        displayName: found.displayName || fallbackName || 'Member',
        avatarUrl: found.avatarUrl || (isSafeAvatarUrl(fallbackAvatarUrl) ? fallbackAvatarUrl : undefined),
      };
    }
    return normalizeProfile({ displayName: fallbackName, avatarUrl: fallbackAvatarUrl }, id, fallbackName, fallbackAvatarUrl);
  };

  return (
    <ProfileContext.Provider value={{ profiles, getProfile, updateProfile }}>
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
