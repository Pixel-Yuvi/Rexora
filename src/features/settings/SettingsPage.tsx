'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/app/providers/AuthProvider';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { useTheme } from '@/app/providers/ThemeProvider';
import { useDemoStore } from '@/store/demo-store';
import { useWorkspacePosts } from '@/hooks/useWorkspacePosts';
import { useWorkspaceMedia } from '@/hooks/useWorkspaceMedia';
import { httpChannelService, httpWorkspaceService } from '@/adapters/http-api-adapter';
import { useAnimeStagger } from '@/lib/motion';
import { useProfileCustomization } from '@/lib/profile-customization';
import { CharacterProfileCard } from '@/components/profile/CharacterProfileCard';
import { ProfileCustomizerModal } from '@/components/profile/ProfileCustomizerModal';
import { StorageDevicesPanel } from './StorageDevicesPanel';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Clock,
  Globe,
  Layers,
  Palette,
  Plus,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';

interface CampaignBlock {
  id: string;
  type: 'hero_hook' | 'clip_embed' | 'cta_bar';
  title: string;
  body: string;
}

const INITIAL_BLOCKS: CampaignBlock[] = [
  {
    id: 'blk_1',
    type: 'hero_hook',
    title: 'Launch Hook Header',
    body: 'Cut locally. Schedule everywhere with scoped workspace gates.',
  },
  {
    id: 'blk_2',
    type: 'clip_embed',
    title: 'Featured 9:16 Short',
    body: 'Synced from local WebCodecs MIT vault export with burned subtitles.',
  },
  {
    id: 'blk_3',
    type: 'cta_bar',
    title: 'Primary Channel CTA',
    body: 'Subscribe & open Studio Queue across Web, iOS, and Android.',
  },
];

export const SettingsPage: React.FC = () => {
  const { authMode, user, membership, isOwnerOrAdmin, updateProfile: updateBackendProfile } = useAuth();
  const {
    currentWorkspace,
    updateWorkspaceSettings: updateLiveWorkspaceSettings,
    refreshWorkspaces,
  } = useWorkspace();
  const {
    theme,
    setTheme,
    gradientTheme,
    setGradientTheme,
    gradientIntensity,
    setGradientIntensity,
    gradientAnimated,
    setGradientAnimated,
  } = useTheme();
  const { getProfile } = useProfileCustomization();
  const {
    posts: demoPosts,
    channels: demoChannels,
    media: demoMedia,
    updateWorkspaceSettings: updateDemoWorkspaceSettings,
    resetDemoData,
  } = useDemoStore();
  const { posts: workspacePosts } = useWorkspacePosts();
  const { media: workspaceMedia } = useWorkspaceMedia();
  const { addToast } = useToast();

  const isAuthenticated = authMode === 'authenticated';
  const canEditSettings = !isAuthenticated || isOwnerOrAdmin;

  const [activeTab, setActiveTab] = useState<
    | 'general'
    | 'appearance'
    | 'branding'
    | 'publishing'
    | 'storage'
    | 'metering'
    | 'mobile_blocks'
    | 'danger'
  >('general');
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const featuredProfileId = isAuthenticated ? user?.id || 'usr_current' : 'usr_owner';
  const featuredName = isAuthenticated
    ? user?.fullName || user?.email || 'Workspace Member'
    : 'the owner';
  const featuredRoleLabel = isAuthenticated
    ? (membership?.role || 'viewer').toUpperCase()
    : 'OWNER';
  const myProfile = getProfile(featuredProfileId, featuredName);

  const [workspaceName, setWorkspaceName] = useState(currentWorkspace.name);
  const [workspaceSlug, setWorkspaceSlug] = useState(currentWorkspace.slug);
  const [timezone, setTimezone] = useState(currentWorkspace.timezone || 'Asia/Kolkata');
  const [requireApproval, setRequireApproval] = useState(true);
  const [brandVoice, setBrandVoice] = useState('');
  const [liveChannelsCount, setLiveChannelsCount] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  // Puck-inspired visual campaign block schema state
  const [blocks, setBlocks] = useState<CampaignBlock[]>(INITIAL_BLOCKS);

  const pageRef = React.useRef<HTMLDivElement>(null);
  useAnimeStagger(pageRef, '[data-anime-stagger]', [activeTab]);

  useEffect(() => {
    setWorkspaceName(currentWorkspace.name);
    setWorkspaceSlug(currentWorkspace.slug);
    setTimezone(currentWorkspace.timezone || 'Asia/Kolkata');
  }, [
    currentWorkspace.id,
    currentWorkspace.name,
    currentWorkspace.slug,
    currentWorkspace.timezone,
  ]);

  useEffect(() => {
    if (isAuthenticated && activeTab === 'danger') {
      setActiveTab('general');
    }
  }, [isAuthenticated, activeTab]);

  useEffect(() => {
    if (!isAuthenticated || !currentWorkspace?.id) return;
    let active = true;

    httpWorkspaceService
      .getSettings(currentWorkspace.id)
      .then((settings: unknown) => {
        if (!active || !settings || typeof settings !== 'object') return;
        const s = settings as {
          timezone?: string;
          defaultTimezone?: string;
          requireApproval?: boolean;
          require_approval?: boolean;
          brandVoice?: string;
          brand_voice?: string;
        };
        const hydratedTz = s.defaultTimezone || s.timezone;
        if (hydratedTz) setTimezone(hydratedTz);
        if (typeof s.requireApproval === 'boolean') setRequireApproval(s.requireApproval);
        else if (typeof s.require_approval === 'boolean') setRequireApproval(s.require_approval);
        if (typeof s.brandVoice === 'string') setBrandVoice(s.brandVoice);
        else if (typeof s.brand_voice === 'string') setBrandVoice(s.brand_voice);
      })
      .catch(() => {
        // Keep currentWorkspace defaults silently if settings endpoint is unavailable
      });

    httpChannelService
      .listChannels(currentWorkspace.id)
      .then((items) => {
        if (active) setLiveChannelsCount(items.length);
      })
      .catch(() => {
        // ignore channel count fallback
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, currentWorkspace?.id]);

  const handleSaveGeneral = async () => {
    if (!isAuthenticated) {
      updateDemoWorkspaceSettings(currentWorkspace.slug, {
        name: workspaceName,
        slug: workspaceSlug,
        timezone,
      });
      addToast({
        type: 'success',
        title: 'Settings Saved',
        message: `Workspace preferences updated. Active timezone is ${timezone}.`,
      });
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: workspaceName.trim(),
        slug: workspaceSlug.trim(),
        timezone,
        requireApproval,
        brandVoice,
      };
      if (updateLiveWorkspaceSettings) {
        await updateLiveWorkspaceSettings(currentWorkspace.id, payload);
      } else {
        await httpWorkspaceService.updateWorkspaceSettings(currentWorkspace.id, payload);
        await refreshWorkspaces?.();
      }
      addToast({
        type: 'success',
        title: 'Settings Saved',
        message: `Workspace preferences saved to database. Active timezone is ${timezone}.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Save Failed',
        message: err instanceof Error ? err.message : 'Unable to persist workspace settings.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetConfirm = () => {
    resetDemoData();
    setResetModalOpen(false);
    addToast({
      type: 'info',
      title: 'Demo State Reset',
      message: 'Restored original demo state and mock fixtures cleanly.',
    });
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  const moveBlock = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= blocks.length) return;
    const next = [...blocks];
    const [removed] = next.splice(index, 1);
    if (removed) next.splice(nextIdx, 0, removed);
    setBlocks(next);
  };

  const addBlock = () => {
    const id = `blk_${Date.now()}`;
    setBlocks((prev) => [
      ...prev,
      {
        id,
        type: 'cta_bar',
        title: `Campaign Section ${prev.length + 1}`,
        body: 'Modular block ready for Web (Next.js) and Mobile (Expo) serialization.',
      },
    ]);
  };

  const activePosts = isAuthenticated ? workspacePosts : demoPosts;
  const activeMedia = isAuthenticated ? workspaceMedia : demoMedia;
  const activeChannelsCount = isAuthenticated ? liveChannelsCount : demoChannels.length;

  // Lago-inspired metered event rows grounded strictly in live store telemetry
  const billableMetrics = [
    {
      code: 'local_webcodecs_renders',
      label: 'Local WebCodecs MP4 Clip Renders',
      used: activeMedia.filter(
        (m) => m.tags?.includes('webcodecs-local') || m.tags?.includes('ffmpeg-local'),
      ).length,
      quota: 'Unlimited ($0.00 / render)',
      status: 'On-Device',
    },
    {
      code: 'scheduled_dispatches',
      label: 'Scheduled Multi-Channel Posts',
      used: activePosts.filter((p) => p.status === 'scheduled').length,
      quota: '500 / month',
      status: 'Active',
    },
    {
      code: 'connected_properties',
      label: 'OAuth Channel Properties',
      used: activeChannelsCount,
      quota: '15 channels',
      status: 'Active',
    },
    {
      code: 'media_vault_assets',
      label: 'Stored Media Vault Items',
      used: activeMedia.length,
      quota: '1,000 items',
      status: 'Active',
    },
  ];

  return (
    <div ref={pageRef} className="space-y-6">
      {/* Top Banner */}
      <div
        data-anime-stagger
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
            Workspace Governance &amp; Settings
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Configure {currentWorkspace.name} ({currentWorkspace.slug}) policies, usage metering,
            and mobile schema
          </p>
        </div>

        <Button
          size="sm"
          onClick={handleSaveGeneral}
          disabled={isSaving || !canEditSettings}
          className="gap-1.5 shadow-sm"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 border-b border-border pb-2 overflow-x-auto no-scrollbar">
        {[
          { id: 'general' as const, label: 'General' },
          { id: 'appearance' as const, label: 'Theme & Appearance' },
          { id: 'branding' as const, label: 'Brand Identity' },
          { id: 'publishing' as const, label: 'Publishing Policies' },
          { id: 'storage' as const, label: 'Connected Devices' },
          { id: 'metering' as const, label: 'Usage & Metering' },
          { id: 'mobile_blocks' as const, label: 'Mobile & Block Builder' },
          ...(!isAuthenticated ? [{ id: 'danger' as const, label: 'Danger Zone' }] : []),
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'bg-surface-active border border-border text-foreground font-semibold'
                : 'border border-transparent text-muted hover:text-foreground hover:bg-surface-elevated/60'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 1. General Tab */}
      {activeTab === 'general' && (
        <div className="space-y-4 max-w-2xl">
          <Card className="border-border bg-surface">
            <CardHeader className="pb-3 border-b border-border/60">
              <CardTitle className="text-sm font-semibold">Workspace Profile</CardTitle>
              <CardDescription>Core identity and public URL path</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div>
                <label className="text-xs font-medium text-muted block mb-1">
                  Workspace Display Name
                </label>
                <Input
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-muted block mb-1">
                  URL Workspace Slug
                </label>
                <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
                  <span className="text-xs font-mono text-muted whitespace-nowrap shrink-0">
                    rexora-chi.vercel.app/app/
                  </span>
                  <Input
                    value={workspaceSlug}
                    onChange={(e) => setWorkspaceSlug(e.target.value)}
                    className="min-w-0 text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-muted block mb-1 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-primary" />
                  <span>Default Publishing Timezone</span>
                </label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-surface-elevated text-xs font-mono text-foreground focus:outline-hidden"
                >
                  <option value="Asia/Kolkata">Asia/Kolkata (IST +05:30) — Default</option>
                  <option value="America/Chicago">America/Chicago (CST -06:00)</option>
                  <option value="America/New_York">America/New_York (EST -05:00)</option>
                  <option value="America/Denver">America/Denver (MST -07:00)</option>
                  <option value="America/Los_Angeles">America/Los_Angeles (PST -08:00)</option>
                  <option value="Europe/London">Europe/London (GMT +00:00)</option>
                  <option value="Europe/Berlin">Europe/Berlin (CET +01:00)</option>
                  <option value="Asia/Tokyo">Asia/Tokyo (JST +09:00)</option>
                  <option value="UTC">UTC (Universal Coordinated Time)</option>
                </select>
                <p className="text-xs text-muted mt-1">
                  All scheduled queue times and calendar slots interpret dates in this timezone.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 1b. Luxury, AMOLED, Gradient & Profile Tab */}
      {activeTab === 'appearance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <Card className="lg:col-span-7 border-border bg-surface">
            <CardHeader className="pb-3 border-b border-border/60">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Palette className="w-4 h-4 text-primary" />
                <span>Appearance &amp; Theme</span>
              </CardTitle>
              <CardDescription>
                Choose Night Grove (default dark), Day Grove (light), AMOLED, or Luxury warm
                charcoal — persisted to your account when signed in.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-5 text-xs">
              <div>
                <label className="text-muted font-medium block mb-2">Surface Theme</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    {
                      id: 'luxury' as const,
                      label: 'Luxury Noir',
                      sub: 'Warm charcoal palette',
                    },
                    { id: 'amoled' as const, label: 'AMOLED Black', sub: '#000000 True OLED' },
                    { id: 'dark' as const, label: 'Night Grove', sub: 'Default graphite & jade' },
                    { id: 'light' as const, label: 'Day Grove', sub: 'Mineral paper light' },
                    { id: 'system' as const, label: 'System Sync', sub: 'Follows OS' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setTheme(m.id);
                        if (isAuthenticated) {
                          updateBackendProfile({ preferredTheme: m.id }).catch(() => {
                            // Local preference remains applied even if backend sync is unavailable
                          });
                        }
                      }}
                      className={`p-2.5 rounded-lg border text-left transition-colors ${
                        theme === m.id
                          ? 'border-primary bg-primary/10 text-foreground'
                          : 'border-border bg-surface-elevated text-muted hover:text-foreground'
                      }`}
                    >
                      <div className="font-semibold">{m.label}</div>
                      <div className="text-[10px] font-mono opacity-80 mt-0.5">{m.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-muted font-medium block mb-2">
                  Theme Gradient Aura Effect
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    {
                      id: 'champagne' as const,
                      label: 'Champagne Gold',
                      sub: 'Luxury default (#B08D57)',
                      swatch: 'linear-gradient(90deg, #B08D57, #C8A87A)',
                    },
                    {
                      id: 'emerald-crimson' as const,
                      label: 'Green × Red Gradient',
                      sub: 'Dual Emerald (#22C55E) + Crimson (#EF4444)',
                      swatch: 'linear-gradient(90deg, #22C55E, #EF4444)',
                    },
                    {
                      id: 'sage' as const,
                      label: 'Muted Sage',
                      sub: 'Default editorial contrast',
                      swatch: 'linear-gradient(90deg, #6FA397, #8396B0)',
                    },
                    {
                      id: 'emerald' as const,
                      label: 'Emerald Pulse',
                      sub: 'Focused neon green signal',
                      swatch: 'linear-gradient(90deg, #22C55E, #10B981)',
                    },
                    {
                      id: 'crimson' as const,
                      label: 'Crimson Flare',
                      sub: 'High-impact red highlight',
                      swatch: 'linear-gradient(90deg, #EF4444, #F97316)',
                    },
                  ].map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGradientTheme(g.id)}
                      className={`p-2.5 rounded-lg border text-left transition-colors ${
                        gradientTheme === g.id
                          ? 'border-primary bg-primary/10'
                          : 'border-border bg-surface-elevated hover:border-primary/40'
                      }`}
                    >
                      <div
                        className="h-2 w-full rounded-full mb-2"
                        style={{ backgroundImage: g.swatch }}
                      />
                      <div className="font-semibold text-foreground">{g.label}</div>
                      <div className="text-[10px] text-muted mt-0.5">{g.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-border">
                <div>
                  <label className="text-muted font-medium block mb-1.5">
                    Gradient Effect Intensity
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['subtle', 'vivid'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setGradientIntensity(lvl)}
                        className={`py-2 px-3 rounded-lg border font-mono capitalize ${
                          gradientIntensity === lvl
                            ? 'bg-primary text-primary-foreground border-primary font-semibold'
                            : 'bg-surface border-border text-muted hover:text-foreground'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-muted font-medium block mb-1.5">
                    Animated Effects &amp; Frames
                  </label>
                  <button
                    type="button"
                    onClick={() => setGradientAnimated(!gradientAnimated)}
                    className={`w-full py-2 px-3 rounded-lg border font-mono flex items-center justify-center gap-1.5 ${
                      gradientAnimated
                        ? 'bg-primary/15 border-primary text-primary font-semibold'
                        : 'bg-surface border-border text-muted'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{gradientAnimated ? 'Animations Enabled' : 'Static (Reduced)'}</span>
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="lg:col-span-5 space-y-3">
            <CharacterProfileCard
              profile={myProfile}
              roleLabel={featuredRoleLabel}
              onCustomize={() => setProfileModalOpen(true)}
            />
          </div>
        </div>
      )}

      {/* 2. Branding Tab */}
      {activeTab === 'branding' && (
        <div className="space-y-4 max-w-2xl">
          <Card className="border-border bg-surface">
            <CardHeader className="pb-3 border-b border-border/60">
              <CardTitle className="text-sm font-semibold">Workspace Brand Mark</CardTitle>
              <CardDescription>
                Logo shown in navigation, login portal, and exported reports
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-surface-elevated border border-border flex items-center justify-center p-2">
                  <img
                    src="/assets/branding/rexora-mark.svg"
                    alt="Rexora Mark"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-foreground">Original Rexora Mark</h4>
                  <p className="text-xs text-muted">
                    Primary vector emblem (/assets/branding/rexora-mark.svg)
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      addToast({
                        type: 'info',
                        title: 'Brand Mark Verified',
                        message: 'Using /assets/branding/rexora-mark.svg cleanly.',
                      });
                    }}
                    className="mt-2 text-xs gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" /> Replace Logo
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-surface">
            <CardHeader className="pb-3 border-b border-border/60">
              <CardTitle className="text-sm font-semibold">
                Brand Voice &amp; AI Copywriting Tone
              </CardTitle>
              <CardDescription>
                Shared voice profile used by Content Studio and publishing guardrails
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-2">
              <textarea
                value={brandVoice}
                onChange={(e) => setBrandVoice(e.target.value)}
                rows={4}
                maxLength={300}
                placeholder="Describe your brand tone, signature CTA style, banned buzzwords, and audience persona..."
                className="w-full rounded-lg border border-border bg-surface-elevated p-3 text-xs text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
              />
              <p className="text-[11px] font-mono text-muted flex justify-between">
                <span>Saved directly to workspace settings when you click Save Changes.</span>
                <span>{brandVoice.length}/300</span>
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 3. Publishing Policies Tab */}
      {activeTab === 'publishing' && (
        <div className="space-y-4 max-w-2xl">
          <Card className="border-border bg-surface">
            <CardHeader className="pb-3 border-b border-border/60">
              <CardTitle className="text-sm font-semibold">Editorial Sign-Off Safeguards</CardTitle>
              <CardDescription>
                Rules preventing unauthorized dispatches to connected channels
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0 divide-y divide-border/70">
              <div className="flex items-start justify-between gap-4 py-4">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-primary" />
                    <span>Enforce Multi-Person Approval Policy</span>
                  </span>
                  <p className="text-xs text-muted leading-relaxed">
                    Require at least one Owner or Admin review before posts dispatch to connected
                    channels.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={requireApproval}
                  onChange={(e) => setRequireApproval(e.target.checked)}
                  className="mt-1 rounded border-border"
                />
              </div>

              <div className="py-4 space-y-1">
                <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-primary" />
                  <span>Default Daily Dispatch Window</span>
                </span>
                <p className="text-xs text-muted">
                  Auto-scheduled releases target the 18:00 to 19:30 {timezone} audience window.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 3b. Connected Devices & Storage Hub Tab */}
      {activeTab === 'storage' && <StorageDevicesPanel />}

      {/* 4. Lago-Inspired Usage & Metering Tab */}
      {activeTab === 'metering' && (
        <div className="space-y-4 max-w-3xl">
          <Card className="border-border bg-surface">
            <CardHeader className="pb-3 border-b border-border/60 flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Activity className="w-4 h-4 text-primary" />
                  <span>Workspace Metering &amp; Quota Ledger</span>
                </CardTitle>
                <CardDescription>
                  Idempotent billable event counters structured cleanly for usage-based metering
                </CardDescription>
              </div>
              <Badge variant="outline" className="font-mono text-[11px] border-border">
                Local Engine: $0.00
              </Badge>
            </CardHeader>
            <CardContent className="pt-0 divide-y divide-border/70">
              {billableMetrics.map((metric) => (
                <div key={metric.code} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-xs font-semibold text-foreground">{metric.label}</div>
                    <div className="text-[11px] font-mono text-muted">code: {metric.code}</div>
                  </div>
                  <div className="text-right shrink-0 space-y-0.5">
                    <div className="text-sm font-semibold tabular-nums text-foreground">
                      {metric.used}{' '}
                      <span className="text-xs font-normal text-muted">/ {metric.quota}</span>
                    </div>
                    <div className="text-[11px] font-mono text-primary">{metric.status}</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* 5. Puck-Inspired Block Builder + Android/iOS Expo Mobile Readiness */}
      {activeTab === 'mobile_blocks' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <Card className="lg:col-span-7 border-border bg-surface">
            <CardHeader className="pb-3 border-b border-border/60 flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Layers className="w-4 h-4 text-primary" />
                  <span>Visual Campaign Block Schema (Puck Pattern)</span>
                </CardTitle>
                <CardDescription>
                  Reorder typed JSON sections rendered across Next.js Web and Expo Mobile
                </CardDescription>
              </div>
              <Button size="sm" variant="outline" onClick={addBlock} className="gap-1 text-xs">
                <Plus className="w-3.5 h-3.5" />
                <span>Add Block</span>
              </Button>
            </CardHeader>
            <CardContent className="pt-0 divide-y divide-border/70">
              {blocks.map((blk, idx) => (
                <div key={blk.id} className="py-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Badge variant="outline" className="text-[10px] font-mono shrink-0">
                        {blk.type}
                      </Badge>
                      <input
                        value={blk.title}
                        onChange={(e) => {
                          const v = e.target.value;
                          setBlocks((prev) =>
                            prev.map((b) => (b.id === blk.id ? { ...b, title: v } : b)),
                          );
                        }}
                        aria-label={`Title for block ${idx + 1}`}
                        className="bg-transparent text-xs font-semibold text-foreground focus:outline-none border-b border-transparent focus:border-primary"
                      />
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveBlock(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 rounded hover:bg-surface-elevated text-muted disabled:opacity-30"
                        aria-label="Move block up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveBlock(idx, 1)}
                        disabled={idx === blocks.length - 1}
                        className="p-1 rounded hover:bg-surface-elevated text-muted disabled:opacity-30"
                        aria-label="Move block down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setBlocks((prev) => prev.filter((b) => b.id !== blk.id))}
                        className="p-1 rounded hover:bg-surface-elevated text-muted hover:text-danger"
                        aria-label="Remove block"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-muted">{blk.body}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="lg:col-span-5 border-border bg-surface">
            <CardHeader className="pb-3 border-b border-border/60">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-primary" />
                <span>Android &amp; iOS Expo Client Sync</span>
              </CardTitle>
              <CardDescription>
                Shared contracts for Expo Router, Obytes template, and React Native Reusables
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-3 text-xs">
              <div className="space-y-1">
                <div className="text-muted">REST &amp; OAuth Base Endpoint</div>
                <code className="block p-2 rounded-lg bg-background border border-border font-mono text-[11px] text-primary break-all">
                  https://rexora-chi.vercel.app/api/v1
                </code>
              </div>
              <div className="space-y-1">
                <div className="text-muted">Deep Link OAuth Callback Scheme (iOS / Android)</div>
                <code className="block p-2 rounded-lg bg-background border border-border font-mono text-[11px] text-foreground">
                  rexora://auth/callback
                </code>
              </div>
              <div className="space-y-1">
                <div className="text-muted">Serialized Campaign Blocks ({blocks.length})</div>
                <pre className="p-2.5 rounded-lg bg-background border border-border font-mono text-[10px] text-muted max-h-40 overflow-y-auto">
                  {JSON.stringify(blocks, null, 2)}
                </pre>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 6. Danger Zone & Reset */}
      {!isAuthenticated && activeTab === 'danger' && (
        <div className="space-y-4 max-w-2xl">
          <Card className="border-danger/40 bg-surface">
            <CardHeader className="pb-3 border-b border-danger/20">
              <CardTitle className="text-sm font-semibold text-danger flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                <span>Demo State Management &amp; Factory Reset</span>
              </CardTitle>
              <CardDescription>
                Reset all modified posts, team members, and telemetry back to original mock fixtures
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <p className="text-xs text-muted leading-relaxed">
                Purge local changes in browser storage and reload initial posts, team members, and
                90-day fixtures cleanly.
              </p>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setResetModalOpen(true)}
                className="border-danger/40 text-danger hover:bg-danger/10 gap-1.5 text-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Demo Data to Initial State</span>
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      <Modal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Confirm Demo State Reset"
        size="sm"
        footer={
          <div className="flex items-center justify-between w-full">
            <Button variant="outline" size="sm" onClick={() => setResetModalOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleResetConfirm}
              className="text-danger border-danger/40 hover:bg-danger/10 gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Confirm Reset
            </Button>
          </div>
        }
      >
        <p className="text-xs text-muted leading-relaxed">
          This will purge local changes in your browser storage and reload original posts, team
          members, and telemetry fixtures. Proceed?
        </p>
      </Modal>

      <ProfileCustomizerModal
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        profileId={featuredProfileId}
      />
    </div>
  );
};
