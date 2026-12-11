'use client';

import React, { useEffect, useState } from 'react';
import { Upload, Sparkles } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  AVATAR_EFFECT_OPTIONS,
  AVATAR_PRESETS,
  BANNER_PRESETS,
  type CustomProfileConfig,
  type DiscordStatus,
  useProfileCustomization,
} from '@/lib/profile-customization';
import { DiscordProfileCard } from './DiscordProfileCard';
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
  profileId = 'usr_yuvraj',
}) => {
  const { getProfile, updateProfile } = useProfileCustomization();
  const { authMode, user, updateProfile: updateBackendProfile } = useAuth();
  const { addToast } = useToast();
  const [draft, setDraft] = useState<CustomProfileConfig>(() => getProfile(profileId));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setDraft(getProfile(profileId, user?.fullName, user?.avatarUrl));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, profileId, user?.fullName, user?.avatarUrl]);

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'avatar' | 'banner',
  ) => {
    const file = e.target.files?.[0];
    e.currentTarget.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      if (target === 'avatar') {
        setDraft((p) => ({ ...p, avatarUrl: reader.result as string }));
      } else {
        setDraft((p) => ({
          ...p,
          bannerPreset: 'custom',
          customBannerUrl: reader.result as string,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (authMode === 'authenticated') {
        const avatarUrl =
          draft.avatarUrl && !draft.avatarUrl.startsWith('data:') ? draft.avatarUrl : undefined;
        await updateBackendProfile({
          fullName: draft.displayName.trim() || undefined,
          avatarUrl,
        });
      }
      updateProfile(profileId, draft);
      addToast({
        type: 'success',
        title: 'Profile Customized',
        message: `Saved profile updates for ${draft.displayName}.`,
      });
      onClose();
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Profile Save Failed',
        message: err instanceof Error ? err.message : 'Unable to save profile changes to database.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Customize Profile, Avatar & Discord Banner"
      description="Live animated banners, custom avatars, frame effects, and presence state."
      size="xl"
      footer={
        <div className="flex items-center justify-between w-full">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={saving}
            className="gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Profile Style'}</span>
          </Button>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 max-h-[72vh] overflow-y-auto pr-1">
        {/* Live Discord Preview */}
        <div className="lg:col-span-5 space-y-3">
          <div className="text-[11px] font-mono text-muted uppercase">Live Card Preview</div>
          <DiscordProfileCard
            profile={draft}
            roleLabel={profileId === 'usr_yuvraj' ? 'OWNER' : 'TEAM'}
          />
        </div>

        {/* Customization Controls */}
        <div className="lg:col-span-7 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-muted block mb-1">Display Name</label>
              <Input
                value={draft.displayName}
                onChange={(e) => setDraft((p) => ({ ...p, displayName: e.target.value }))}
              />
            </div>
            <div>
              <label className="text-muted block mb-1">Handle</label>
              <Input
                value={draft.handle}
                onChange={(e) => setDraft((p) => ({ ...p, handle: e.target.value }))}
                className="font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-muted block mb-1">Presence Status</label>
              <select
                value={draft.status}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, status: e.target.value as DiscordStatus }))
                }
                className="w-full h-10 px-3 rounded-lg border border-border bg-surface text-foreground font-mono"
              >
                <option value="online">Online (Green)</option>
                <option value="streaming">Live Studio</option>
                <option value="idle">Idle (Amber)</option>
                <option value="dnd">Do Not Disturb (Red)</option>
              </select>
            </div>
            <div>
              <label className="text-muted block mb-1">Custom Status Note</label>
              <Input
                value={draft.statusText}
                onChange={(e) => setDraft((p) => ({ ...p, statusText: e.target.value }))}
                placeholder="Cutting shorts..."
              />
            </div>
          </div>

          <div>
            <label className="text-muted block mb-1">Bio</label>
            <Textarea
              rows={2}
              value={draft.bio}
              onChange={(e) => setDraft((p) => ({ ...p, bio: e.target.value }))}
              className="min-h-[64px]"
            />
          </div>

          {/* Avatar Picker + Upload */}
          <div className="space-y-2 pt-2 border-t border-border">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-foreground">Choose or Upload Avatar</span>
              <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-border bg-surface-elevated hover:border-primary/50 cursor-pointer text-[11px] font-mono">
                <Upload className="w-3 h-3 text-primary" />
                <span>Upload Avatar</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, 'avatar')}
                />
              </label>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {AVATAR_PRESETS.map((av) => (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, avatarUrl: av.url }))}
                  title={av.label}
                  className={`h-11 w-11 rounded-full overflow-hidden border-2 transition-all ${
                    draft.avatarUrl === av.url
                      ? 'border-primary scale-105'
                      : 'border-border opacity-80 hover:opacity-100'
                  }`}
                >
                  <img src={av.url} alt={av.label} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
            <Input
              value={draft.avatarUrl.startsWith('data:') ? '' : draft.avatarUrl}
              onChange={(e) => setDraft((p) => ({ ...p, avatarUrl: e.target.value }))}
              placeholder="Or paste any avatar image URL (https://...)"
              className="font-mono"
            />
          </div>

          {/* Animated Discord Banner & Frame Effects */}
          <div className="space-y-2 pt-2 border-t border-border">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="font-semibold text-foreground">Banner Style &amp; Animation</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, bannerAnimated: !p.bannerAnimated }))}
                  className={`px-2.5 py-1 rounded-md border font-mono text-[11px] ${
                    draft.bannerAnimated
                      ? 'bg-primary/15 border-primary text-primary'
                      : 'bg-surface border-border text-muted'
                  }`}
                >
                  {draft.bannerAnimated ? 'Animation: ON' : 'Animation: OFF'}
                </button>
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-border bg-surface-elevated hover:border-primary/50 cursor-pointer text-[11px] font-mono">
                  <Upload className="w-3 h-3 text-primary" />
                  <span>Upload Banner</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, 'banner')}
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {BANNER_PRESETS.map((bp) => (
                <button
                  key={bp.id}
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, bannerPreset: bp.id }))}
                  className={`p-2 rounded-lg border text-left transition-all ${
                    draft.bannerPreset === bp.id
                      ? 'border-primary bg-primary/10'
                      : 'border-border bg-surface-elevated hover:border-primary/40'
                  }`}
                >
                  <div
                    className="h-6 rounded mb-1.5"
                    style={{ backgroundImage: bp.gradientStyle }}
                  />
                  <div className="font-medium text-foreground text-[11px] truncate">{bp.label}</div>
                </button>
              ))}
            </div>

            <div>
              <label className="text-muted block mb-1">Discord Avatar Frame Effect</label>
              <div className="flex flex-wrap gap-1.5">
                {AVATAR_EFFECT_OPTIONS.map((ef) => (
                  <button
                    key={ef.id}
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, avatarEffect: ef.id }))}
                    className={`px-2.5 py-1 rounded-md border text-[11px] font-mono transition-colors ${
                      draft.avatarEffect === ef.id
                        ? 'bg-primary text-primary-foreground border-primary font-semibold'
                        : 'bg-surface border-border text-muted hover:text-foreground'
                    }`}
                  >
                    {ef.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
