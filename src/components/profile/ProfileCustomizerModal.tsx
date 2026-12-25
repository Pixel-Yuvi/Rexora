'use client';

import React, { useEffect, useState } from 'react';
import { UserRound } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  isSafeAvatarUrl,
  type CustomProfileConfig,
  useProfileCustomization,
} from '@/lib/profile-customization';
import { useToast } from '@/components/ui/toast';
import { useAuth } from '@/app/providers/AuthProvider';

export interface ProfileCustomizerModalProps {
  open: boolean;
  onClose: () => void;
  profileId?: string;
}

export const ProfileCustomizerModal: React.FC<ProfileCustomizerModalProps> = ({
  open,
  onClose,
  profileId = 'usr_owner',
}) => {
  const { getProfile, updateProfile } = useProfileCustomization();
  const { authMode, user, membership, updateProfile: updateBackendProfile } = useAuth();
  const { addToast } = useToast();
  const [draft, setDraft] = useState<CustomProfileConfig>(() =>
    getProfile(profileId, user?.fullName, user?.avatarUrl),
  );
  const [avatarUrlInput, setAvatarUrlInput] = useState<string>('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      const current = getProfile(profileId, user?.fullName, user?.avatarUrl);
      setDraft(current);
      setAvatarUrlInput(current.avatarUrl || '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, profileId, user?.fullName, user?.avatarUrl]);

  const trimmedAvatar = avatarUrlInput.trim();
  const avatarValid = !trimmedAvatar || isSafeAvatarUrl(trimmedAvatar);
  const initials = (draft.displayName.trim() || user?.fullName || 'RX')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const handleSave = async () => {
    const name = draft.displayName.trim();
    if (name.length < 2) {
      addToast({
        type: 'error',
        title: 'Valid Name Required',
        message: 'Enter a display name of at least 2 characters.',
      });
      return;
    }
    if (!avatarValid) {
      addToast({
        type: 'error',
        title: 'Invalid Avatar URL',
        message: 'Avatar URL must start with https://, http://, or a safe local path (/).',
      });
      return;
    }

    setSaving(true);
    try {
      const nextAvatar = trimmedAvatar || undefined;
      if (authMode === 'authenticated') {
        await updateBackendProfile({
          fullName: name,
          ...(nextAvatar ? { avatarUrl: nextAvatar } : {}),
        });
      }
      updateProfile(profileId, {
        displayName: name,
        avatarUrl: nextAvatar,
      });
      addToast({
        type: 'success',
        title: 'Profile Updated',
        message:
          authMode === 'authenticated'
            ? `Saved profile changes for ${name} to your account.`
            : `Updated local demo profile for ${name}.`,
      });
      onClose();
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Profile Save Failed',
        message: err instanceof Error ? err.message : 'Unable to save profile changes.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit User Profile"
      description="Manage the display name and avatar shown across your workspaces."
      size="md"
      footer={
        <div className="flex w-full items-center justify-between">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            isLoading={saving}
            disabled={!avatarValid}
          >
            Save profile
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center gap-4 rounded-xl border border-border bg-surface-elevated/50 p-4">
          {avatarValid && trimmedAvatar ? (
            <img
              src={trimmedAvatar}
              alt={draft.displayName || 'User avatar'}
              className="h-14 w-14 shrink-0 rounded-full border border-border object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-border bg-primary/15 font-heading text-base font-semibold text-primary">
              {initials || <UserRound className="h-5 w-5" />}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate font-heading text-base font-semibold text-foreground">
              {draft.displayName.trim() || 'Your name'}
            </p>
            <p className="truncate text-xs text-muted">
              {user?.email || 'Demo workspace session'}
              {membership?.role ? ` · ${membership.role}` : ''}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="profile-display-name" className="mb-1.5 block text-xs font-medium text-foreground">
              Display name
            </label>
            <Input
              id="profile-display-name"
              value={draft.displayName}
              maxLength={40}
              onChange={(e) => setDraft((p) => ({ ...p, displayName: e.target.value }))}
              placeholder="Alex Rivera"
            />
          </div>

          <div>
            <label htmlFor="profile-avatar-url" className="mb-1.5 block text-xs font-medium text-foreground">
              Avatar image URL <span className="font-normal text-muted">(optional)</span>
            </label>
            <Input
              id="profile-avatar-url"
              type="url"
              value={avatarUrlInput}
              maxLength={500}
              onChange={(e) => setAvatarUrlInput(e.target.value)}
              placeholder="https://example.com/avatar.jpg"
            />
            {!avatarValid && (
              <p className="mt-1 text-xs text-danger">
                Use a valid https://, http://, or relative (/) URL.
              </p>
            )}
            <p className="mt-1.5 text-xs text-muted">
              {authMode === 'authenticated'
                ? 'Saved securely to your Rexora account via PostgreSQL.'
                : 'Stored locally in demo sandbox mode. Sign in to sync across devices.'}
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
};
