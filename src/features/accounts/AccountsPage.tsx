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
import { CheckCircle2, RefreshCw, Plus, Unplug, KeyRound, ShieldCheck } from 'lucide-react';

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
  const [connectPlatform, setConnectPlatform] = useState<SocialPlatform>('instagram');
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
        title: 'Channel Synchronized',
        message: `Successfully verified OAuth token and synced status for ${handle}.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Sync Failed',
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

  const handleLiveOAuthStart = async (platform: SocialPlatform) => {
    setIsConnectingLive(true);
    try {
      const { authorizationUrl } = await initiateOAuthConnect(platform);
      window.location.href = authorizationUrl;
    } catch (err) {
      addToast({
        type: 'error',
        title: `${platform.toUpperCase()} OAuth Unavailable`,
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
    connectChannelDemo(connectPlatform, connectHandle, connectName);
    setIsOAuthStep(false);
    setConnectModalOpen(false);
    setConnectHandle('');
    setConnectName('');
    addToast({
      type: 'success',
      title: 'Account Connected (Demo)',
      message: `Successfully connected ${connectPlatform.toUpperCase()} account ${connectHandle}.`,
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
            <h1 className="text-2xl font-bold tracking-tight text-foreground font-heading">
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
          title="OAuth 2.0 Simulated Sandboxing Active"
        >
          YouTube Data API v3, Instagram Graph API, and Facebook Pages token operations run in
          sandbox simulation so you can test expiry warnings and publishing safeguards without live
          credentials.
        </InlineBanner>
      )}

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
          description="Connect YouTube, Instagram, or Facebook via OAuth 2.0 to schedule and monitor real posts."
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
            const platformLabel =
              chan.platform === 'youtube'
                ? 'YOUTUBE'
                : chan.platform === 'instagram'
                  ? 'INSTAGRAM'
                  : 'FACEBOOK';

            return (
              <Card
                key={chan.id}
                className={`border-border bg-surface transition-all flex flex-col justify-between overflow-hidden ${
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
                          {platformLabel.slice(0, 2)}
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

                    <StatusIndicator
                      status={chan.status}
                      label={!isAuthenticated ? 'Simulated' : undefined}
                    />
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
                    <span>Last synced: {new Date(chan.lastSyncedAt).toLocaleTimeString()}</span>
                    <span className="text-primary font-semibold">
                      {isAuthenticated ? 'LIVE OAUTH' : 'DEMO OK'}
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
                      Sync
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
              Select a social provider to authorize via OAuth 2.0 + PKCE. Encrypted tokens are
              stored in Supabase Vault tables.
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(['youtube', 'instagram', 'facebook'] as SocialPlatform[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  disabled={isConnectingLive}
                  onClick={() => void handleLiveOAuthStart(p)}
                  className="py-3 px-2 rounded-xl border border-border bg-surface hover:border-primary text-xs font-semibold capitalize transition-all"
                >
                  {p}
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
              <div className="grid grid-cols-3 gap-2">
                {(['instagram', 'youtube', 'facebook'] as SocialPlatform[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setConnectPlatform(p)}
                    className={`py-2 rounded-xl border text-xs font-semibold capitalize transition-all ${
                      connectPlatform === p
                        ? 'bg-primary/10 border-primary text-primary shadow-xs'
                        : 'bg-surface border-border text-muted hover:text-foreground'
                    }`}
                  >
                    {p}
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
