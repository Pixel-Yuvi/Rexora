'use client';

import React, { useState, useRef } from 'react';
import { useWorkspaceChannels } from '@/hooks/useWorkspaceChannels';
import { useAnimeStagger } from '@/lib/motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { InlineBanner } from '@/components/ui/inline-banner';
import { StatusIndicator } from '@/components/ui/status-indicator';
import { EmptyState } from '@/components/ui/empty-state';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import type { SocialPlatform } from '@/types/channels';
import {
  OAuthSetupChecklist,
  PLATFORM_REGISTRY,
  getPlatformMeta,
  type ExtendedSocialPlatform,
} from './OAuthSetupChecklist';
import {
  CheckCircle2,
  RefreshCw,
  Plus,
  Unplug,
  KeyRound,
  ShieldCheck,
  Zap,
} from 'lucide-react';

export const AccountsPage: React.FC = () => {
  const {
    channels,
    isAuthenticated,
    isLoading,
    error,
    syncChannel,
    disconnectChannel,
    initiateOAuthConnect,
    connectChannelDemo,
  } = useWorkspaceChannels();
  const { addToast } = useToast();

  const [isSyncing, setIsSyncing] = useState<string | null>(null);
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [connectPlatform, setConnectPlatform] = useState<ExtendedSocialPlatform>('instagram');
  const [connectHandle, setConnectHandle] = useState('');
  const [connectName, setConnectName] = useState('');
  const [isOAuthStep, setIsOAuthStep] = useState(false);
  const [isConnectingLive, setIsConnectingLive] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);
  useAnimeStagger(pageRef, '[data-anime-stagger]', []);

  const handleSync = async (id: string, handle: string) => {
    setIsSyncing(id);
    try {
      await syncChannel(id);
      addToast({
        type: 'success',
        title: isAuthenticated ? 'Channel Record Checked' : 'Sandbox State Refreshed',
        message: isAuthenticated
          ? `Checked stored connection record for ${handle}.`
          : `Updated simulated status locally for ${handle}. No live OAuth request was made.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: isAuthenticated ? 'Check Failed' : 'Sandbox Refresh Failed',
        message: err instanceof Error ? err.message : `Unable to refresh token for ${handle}.`,
      });
    } finally {
      setIsSyncing(null);
    }
  };

  const handleDisconnect = async (id: string, handle: string) => {
    try {
      await disconnectChannel(id);
      addToast({
        type: 'info',
        title: 'Channel Disconnected',
        message: `${handle} has been disconnected. Scheduled posts for this channel are paused.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Disconnect Failed',
        message: err instanceof Error ? err.message : `Unable to disconnect ${handle}.`,
      });
    }
  };

  const handleLiveOAuthStart = async (platform: ExtendedSocialPlatform) => {
    setIsConnectingLive(true);
    try {
      // Server connectorRegistry supports all 7 platforms; client SocialPlatform type narrows to 3 today.
      const { authorizationUrl } = await initiateOAuthConnect(platform as SocialPlatform);
      window.location.href = authorizationUrl;
    } catch (err) {
      addToast({
        type: 'error',
        title: `${getPlatformMeta(platform).label} OAuth Unavailable`,
        message:
          err instanceof Error
            ? err.message
            : 'Configure platform OAuth client credentials on the backend before connecting.',
      });
    } finally {
      setIsConnectingLive(false);
    }
  };

  const handleSimulateOAuth = () => {
    if (!connectHandle.trim() || !connectName.trim()) {
      addToast({
        type: 'error',
        title: 'Input Required',
        message: 'Please provide account handle and display name.',
      });
      return;
    }
    setIsOAuthStep(true);
  };

  const handleCompleteOAuth = () => {
    // demo-store accepts any platform string cleanly; client SocialPlatform narrows to 3 today.
    connectChannelDemo(connectPlatform as SocialPlatform, connectHandle, connectName);
    setIsOAuthStep(false);
    setConnectModalOpen(false);
    setConnectHandle('');
    setConnectName('');
    addToast({
      type: 'success',
      title: 'SANDBOX Account Connected (Demo)',
      message: `Added simulated ${getPlatformMeta(connectPlatform).label} account ${connectHandle}. No live OAuth login occurred.`,
    });
  };

  const handleSandboxQuickConnect = (platform: ExtendedSocialPlatform) => {
    if (isAuthenticated) {
      addToast({
        type: 'info',
        title: 'Demo Mode Only',
        message:
          'Sandbox quick-connect only runs in the demo workspace. Use OAuth 2.0 or see the setup checklist below.',
      });
      return;
    }
    const meta = PLATFORM_REGISTRY.find((item) => item.id === platform);
    if (!meta) return;

    const alreadyActive = channels.some(
      (chan) => (chan.platform as string) === platform && chan.status !== 'disconnected',
    );
    if (alreadyActive) {
      addToast({
        type: 'info',
        title: `${meta.label} Already Added (SANDBOX)`,
        message: `A simulated ${meta.label} account is already in this workspace. Use the modal to add a custom handle.`,
      });
      return;
    }

    connectChannelDemo(meta.id as SocialPlatform, meta.sandboxHandle, meta.sandboxDisplayName);
    addToast({
      type: 'success',
      title: `${meta.label} Connected (SANDBOX / DEMO)`,
      message: `Added ${meta.sandboxHandle} locally for testing. Never treated as a live OAuth login.`,
    });
  };

  return (
    <div ref={pageRef} className="space-y-6">
      <div
        data-anime-stagger
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
              Connected Social Channels
            </h1>
            {!isAuthenticated && (
              <Badge
                variant="outline"
                className="border-primary/40 text-primary font-mono text-[10px]"
              >
                SIMULATION / DEMO
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted font-mono mt-0.5">
            Manage authenticated OAuth 2.0 API connections and publishing token lifecycles
          </p>
        </div>

        <Button size="sm" onClick={() => setConnectModalOpen(true)} className="gap-1.5 shadow-sm">
          <Plus className="h-3.5 w-3.5" />
          {isAuthenticated ? 'Connect Channel' : 'Connect Channel (Demo)'}
        </Button>
      </div>

      {!isAuthenticated && (
        <InlineBanner
          tone="info"
          compact
          icon={ShieldCheck}
          title="SANDBOX / DEMO Simulation Active (No Live OAuth)"
        >
          YouTube, Instagram, Facebook, TikTok, X, LinkedIn, and Twitch run in local sandbox mode so
          you can test workflows and expiry warnings without live credentials or passwords.
        </InlineBanner>
      )}

      {/* 1-Click All-7-Platform Sandbox Quick-Connect Bar */}
      <Card className="border-border bg-surface">
        <CardHeader className="py-3 px-4 border-b border-border/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Zap className="w-4 h-4 text-primary shrink-0" />
              <CardTitle className="text-sm font-semibold">
                1-Click Sandbox Quick-Connect
              </CardTitle>
              <Badge variant="outline" className="border-primary/40 text-primary text-[10px] py-0">
                SANDBOX / DEMO
              </Badge>
            </div>
            <p className="text-[11px] font-mono text-muted">
              {isAuthenticated
                ? 'Disabled in authenticated workspaces — see OAuth checklist below'
                : 'Test all 7 platforms instantly without credentials'}
            </p>
          </div>
        </CardHeader>
        <CardContent className="p-3.5">
          <div className="flex flex-wrap gap-2">
            {PLATFORM_REGISTRY.map((meta) => {
              const hasSandbox =
                !isAuthenticated &&
                channels.some(
                  (chan) => (chan.platform as string) === meta.id && chan.status !== 'disconnected',
                );
              return (
                <button
                  key={meta.id}
                  type="button"
                  disabled={isAuthenticated}
                  onClick={() => handleSandboxQuickConnect(meta.id)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors ${
                    isAuthenticated
                      ? 'border-border/60 bg-surface-elevated/40 text-muted/60 cursor-not-allowed'
                      : hasSandbox
                        ? 'border-primary/45 bg-primary/10 text-foreground hover:border-primary'
                        : 'border-border bg-surface-elevated text-foreground hover:border-primary/60 hover:bg-primary/5'
                  }`}
                >
                  <span className="w-5 h-5 rounded-md bg-background/80 border border-border flex items-center justify-center font-mono text-[9px] font-bold text-primary">
                    {meta.shortCode}
                  </span>
                  <span>{meta.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded font-mono text-[9px] uppercase ${
                      hasSandbox
                        ? 'bg-primary/20 text-primary font-semibold'
                        : 'bg-background/60 text-muted'
                    }`}
                  >
                    {hasSandbox ? 'SANDBOX ON' : 'DEMO'}
                  </span>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="p-3 rounded-xl border border-danger/40 bg-danger/10 text-xs text-danger font-mono">
          {error}
        </div>
      )}

      {isLoading && channels.length === 0 ? (
        <div className="py-12 text-center text-xs font-mono text-muted">
          Loading workspace social channels...
        </div>
      ) : channels.length === 0 ? (
        <EmptyState
          title="No social accounts connected yet"
          description="Use 1-Click Sandbox Quick-Connect above for demo testing, or review the OAuth setup checklist for all 7 platforms."
          action={
            <Button size="sm" onClick={() => setConnectModalOpen(true)} className="gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              Connect First Channel
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {channels.map((chan) => {
            const { label: platformLabel, shortCode: platformCode } = getPlatformMeta(
              chan.platform,
            );
            const isSandbox = !isAuthenticated;
            const statusLabel = isSandbox
              ? chan.status === 'disconnected'
                ? 'Sandbox Off'
                : chan.status === 'expiring_soon'
                  ? 'Sandbox Expiring'
                  : 'SANDBOX'
              : chan.status === 'active'
                ? 'Stored OAuth'
                : undefined;

            return (
              <Card
                key={chan.id}
                className={`border-border bg-surface transition-colors flex flex-col justify-between overflow-hidden ${
                  chan.status === 'expiring_soon'
                    ? 'border-warning/45'
                    : chan.status === 'disconnected'
                      ? 'opacity-65'
                      : 'hover:border-primary/50'
                }`}
              >
                <CardHeader className="pb-3 space-y-3 border-b border-border/60">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      {chan.avatarUrl ? (
                        <img
                          src={chan.avatarUrl}
                          alt={chan.displayName}
                          className="w-10 h-10 rounded-full object-cover border border-border shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-primary/15 border border-border flex items-center justify-center text-xs font-bold text-primary shrink-0">
                          {platformCode}
                        </div>
                      )}
                      <div className="min-w-0">
                        <CardTitle className="text-sm font-semibold truncate">
                          {chan.displayName}
                        </CardTitle>
                        <CardDescription className="text-xs font-mono truncate">
                          {platformLabel} &middot; {chan.handle}
                        </CardDescription>
                      </div>
                    </div>

                    <StatusIndicator status={chan.status} label={statusLabel} />
                  </div>

                  <div className="grid grid-cols-2 pt-2 border-t border-border/50 divide-x divide-border/50 text-xs font-mono">
                    <div className="pr-3">
                      <span className="text-muted block text-[10px]">Followers / Subs</span>
                      <span className="font-semibold text-foreground text-sm tabular-nums">
                        {chan.followersCount.toLocaleString()}
                      </span>
                    </div>
                    <div className="pl-3">
                      <span className="text-muted block text-[10px]">Token Health</span>
                      <span
                        className={`font-semibold tabular-nums ${
                          chan.status === 'active'
                            ? 'text-success'
                            : chan.status === 'expiring_soon'
                              ? 'text-warning'
                              : 'text-muted'
                        }`}
                      >
                        {chan.status === 'active'
                          ? 'Healthy'
                          : chan.status === 'expiring_soon'
                            ? 'Expiring soon'
                            : 'Disconnected'}
                      </span>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 pt-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-muted block mb-1">
                      Authorized API Scopes
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {chan.scopes.map((scope) => (
                        <span
                          key={scope}
                          className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-surface-elevated border border-border text-muted"
                        >
                          {scope}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="text-[10px] text-muted font-mono flex items-center justify-between pt-2 border-t border-border/40">
                    <span>
                      {isSandbox ? 'Demo updated:' : 'Record checked:'}{' '}
                      {new Date(chan.lastSyncedAt).toLocaleTimeString()}
                    </span>
                    <span className={isSandbox ? 'text-warning font-semibold' : 'text-primary font-semibold'}>
                      {isSandbox ? 'SANDBOX / DEMO' : 'OAUTH RECORD'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void handleSync(chan.id, chan.handle)}
                      disabled={isSyncing === chan.id}
                      className="flex-1 gap-1.5 text-xs"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${isSyncing === chan.id ? 'animate-spin text-primary' : ''}`}
                      />
                      {isSandbox ? 'Refresh Demo' : 'Check Record'}
                    </Button>

                    {chan.status === 'disconnected' ? (
                      <Button
                        size="sm"
                        onClick={() => void handleSync(chan.id, chan.handle)}
                        className="flex-1 text-xs gap-1.5"
                      >
                        <KeyRound className="w-3.5 h-3.5" /> Reconnect
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => void handleDisconnect(chan.id, chan.handle)}
                        className="text-xs text-muted hover:text-danger hover:bg-danger/10 px-2.5"
                        title="Disconnect Account"
                      >
                        <Unplug className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <OAuthSetupChecklist />

      <Modal
        open={connectModalOpen}
        onClose={() => {
          setConnectModalOpen(false);
          setIsOAuthStep(false);
        }}
        title={
          isAuthenticated
            ? 'Connect Social Account (OAuth 2.0)'
            : isOAuthStep
              ? `OAuth 2.0 Consent Simulation: ${connectPlatform.toUpperCase()}`
              : 'Connect New Social Account (Demo)'
        }
        size="md"
      >
        {isAuthenticated ? (
          <div className="space-y-4">
            <p className="text-xs text-muted">
              Select a provider to initiate OAuth 2.0 + PKCE. Backend connectors currently enforce
              the 501 transport guard until live provider HTTP transport is configured.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PLATFORM_REGISTRY.map((meta) => (
                <button
                  key={meta.id}
                  type="button"
                  disabled={isConnectingLive}
                  onClick={() => void handleLiveOAuthStart(meta.id)}
                  className="py-2.5 px-2 rounded-xl border border-border bg-surface hover:border-primary text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                >
                  <span className="font-mono text-[9px] text-primary">{meta.shortCode}</span>
                  <span>{meta.label}</span>
                </button>
              ))}
            </div>
            <div className="flex justify-end pt-2 border-t border-border">
              <Button variant="outline" size="sm" onClick={() => setConnectModalOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        ) : !isOAuthStep ? (
          <div className="space-y-4">
            <p className="text-xs text-muted">
              Choose the network you want to link to your workspace. In this demo mode, you can
              connect any simulated handle.
            </p>

            <div>
              <label className="text-xs font-medium text-muted block mb-1">Network Platform</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PLATFORM_REGISTRY.map((meta) => (
                  <button
                    key={meta.id}
                    type="button"
                    onClick={() => setConnectPlatform(meta.id)}
                    className={`py-2 px-2 rounded-xl border text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                      connectPlatform === meta.id
                        ? 'bg-primary/10 border-primary text-primary shadow-xs'
                        : 'bg-surface border-border text-muted hover:text-foreground'
                    }`}
                  >
                    <span className="font-mono text-[9px]">{meta.shortCode}</span>
                    <span>{meta.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-muted block mb-1">Account Handle</label>
              <Input
                placeholder="@summitbrand"
                value={connectHandle}
                onChange={(e) => setConnectHandle(e.target.value)}
                className="text-xs font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-muted block mb-1">Display Name</label>
              <Input
                placeholder="Summit Brand Official"
                value={connectName}
                onChange={(e) => setConnectName(e.target.value)}
                className="text-xs"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border">
              <Button variant="outline" size="sm" onClick={() => setConnectModalOpen(false)}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleSimulateOAuth} className="gap-1.5">
                Continue to Consent &rarr;
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 p-4 bg-surface-elevated rounded-xl border border-border text-foreground">
            <div className="text-center space-y-1 py-2">
              <div className="w-11 h-11 rounded-full bg-primary/15 border border-primary/35 flex items-center justify-center mx-auto text-primary">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold">Rexora Cloud Platform</h3>
              <p className="text-xs text-muted">
                requests permission to manage and publish content for:
              </p>
              <p className="text-xs font-bold text-primary font-mono">
                {connectHandle} ({connectName})
              </p>
            </div>

            <div className="space-y-2 text-xs border-y border-border py-3 text-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                <span>Publish photos, videos, reels, and stories on your behalf</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                <span>Read engagement metrics, follower analytics, and impressions</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                <span>Manage post comments and direct message responses</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOAuthStep(false)}
                className="text-muted hover:text-foreground"
              >
                Back
              </Button>
              <Button size="sm" onClick={handleCompleteOAuth} className="gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Grant Access (Demo)
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
