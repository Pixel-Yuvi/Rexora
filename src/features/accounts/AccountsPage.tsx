import React, { useState } from 'react';
import { useDemoStore } from '@/store/demo-store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import type { SocialPlatform } from '@/types/channels';
import {
  CheckCircle2,
  RefreshCw,
  Plus,
  Unplug,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';

export const AccountsPage: React.FC = () => {
  const { channels, syncChannelDemo, disconnectChannelDemo, connectChannelDemo } = useDemoStore();
  const { addToast } = useToast();

  const [isSyncing, setIsSyncing] = useState<string | null>(null);
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [connectPlatform, setConnectPlatform] = useState<SocialPlatform>('instagram');
  const [connectHandle, setConnectHandle] = useState('');
  const [connectName, setConnectName] = useState('');
  const [isOAuthStep, setIsOAuthStep] = useState(false);

  const handleSync = (id: string, handle: string) => {
    setIsSyncing(id);
    setTimeout(() => {
      syncChannelDemo(id);
      setIsSyncing(null);
      addToast({
        type: 'success',
        title: 'Channel Synchronized',
        message: `Successfully verified OAuth token and fetched latest metrics for ${handle}.`,
      });
    }, 600);
  };

  const handleDisconnect = (id: string, handle: string) => {
    disconnectChannelDemo(id);
    addToast({
      type: 'info',
      title: 'Channel Disconnected',
      message: `${handle} has been disconnected. Scheduled posts for this channel are paused.`,
    });
  };

  const handleSimulateOAuth = () => {
    if (!connectHandle.trim() || !connectName.trim()) {
      addToast({ type: 'error', title: 'Input Required', message: 'Please provide account handle and display name.' });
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
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
              Connected Social Channels
            </h1>
            <Badge variant="outline" className="border-primary/40 text-primary font-mono text-[10px]">
              SIMULATION / DEMO
            </Badge>
          </div>
          <p className="text-xs text-muted font-mono mt-0.5">
            Manage authenticated OAuth 2.0 API connections and publishing token lifecycles
          </p>
        </div>

        <Button size="sm" onClick={() => setConnectModalOpen(true)} className="gap-1.5 shadow-sm">
          <Plus className="h-3.5 w-3.5" />
          Connect Channel (Demo)
        </Button>
      </div>

      {/* Demo Notice Banner */}
      <div className="p-4 rounded-xl border border-primary/30 bg-primary/5 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <p className="font-semibold text-foreground">
            OAuth 2.0 Simulated Sandboxing Active
          </p>
          <p className="text-muted leading-relaxed">
            All YouTube Data API v3, Instagram Graph API, and Facebook Pages API token operations are running in
            high-fidelity simulation mode. You can test token expiry warnings, reconnect accounts, and verify publishing
            safeguards without live production API credentials.
          </p>
        </div>
      </div>

      {/* Account Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {channels.map((chan) => {
          const isYt = chan.platform === 'youtube';
          const isIg = chan.platform === 'instagram';

          return (
            <Card
              key={chan.id}
              className={`border-border bg-surface transition-all flex flex-col justify-between overflow-hidden ${
                chan.status === 'expiring_soon'
                  ? 'border-amber-500/40'
                  : chan.status === 'disconnected'
                  ? 'border-neutral-700 opacity-60'
                  : 'hover:border-primary/60'
              }`}
            >
              {/* Card Header with Brand Color Accents */}
              <div
                className={`h-1.5 w-full ${
                  isYt ? 'bg-red-600' : isIg ? 'bg-gradient-to-r from-purple-500 to-pink-500' : 'bg-blue-600'
                }`}
              />
              <CardHeader className="pb-3 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={chan.avatarUrl}
                      alt={chan.displayName}
                      className="w-12 h-12 rounded-full object-cover border border-border"
                    />
                    <div>
                      <CardTitle className="text-sm font-semibold">{chan.displayName}</CardTitle>
                      <CardDescription className="text-xs font-mono">{chan.handle}</CardDescription>
                    </div>
                  </div>

                  <Badge
                    variant={
                      chan.status === 'active'
                        ? 'success'
                        : chan.status === 'expiring_soon'
                        ? 'warning'
                        : 'outline'
                    }
                  >
                    {chan.status === 'active'
                      ? 'CONNECTED'
                      : chan.status === 'expiring_soon'
                      ? 'TOKEN EXPIRING'
                      : 'DISCONNECTED'}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-surface-elevated text-xs font-mono">
                  <div>
                    <span className="text-muted block text-[10px]">Followers / Subs</span>
                    <span className="font-semibold text-foreground text-sm">
                      {chan.followersCount.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted block text-[10px]">Token Health</span>
                    <span
                      className={`font-semibold ${
                        chan.status === 'active'
                          ? 'text-emerald-400'
                          : chan.status === 'expiring_soon'
                          ? 'text-amber-400'
                          : 'text-muted'
                      }`}
                    >
                      {chan.status === 'active' ? 'Valid (90d)' : chan.status === 'expiring_soon' ? 'Expires in 4d' : 'Revoked'}
                    </span>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-3 pt-0">
                {/* Permissions & Scopes */}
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
                  <span className="text-primary font-semibold">DEMO OK</span>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleSync(chan.id, chan.handle)}
                    disabled={isSyncing === chan.id}
                    className="flex-1 gap-1.5 text-xs"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncing === chan.id ? 'animate-spin text-primary' : ''}`} />
                    Sync
                  </Button>

                  {chan.status === 'disconnected' ? (
                    <Button
                      size="sm"
                      onClick={() => handleSync(chan.id, chan.handle)}
                      className="flex-1 text-xs gap-1.5"
                    >
                      <KeyRound className="w-3.5 h-3.5" /> Reconnect
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDisconnect(chan.id, chan.handle)}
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

      {/* Connect Account Simulated OAuth Modal */}
      <Modal
        open={connectModalOpen}
        onClose={() => {
          setConnectModalOpen(false);
          setIsOAuthStep(false);
        }}
        title={isOAuthStep ? `OAuth 2.0 Consent Simulation: ${connectPlatform.toUpperCase()}` : 'Connect New Social Account (Demo)'}
        size="md"
      >
        {!isOAuthStep ? (
          <div className="space-y-4">
            <p className="text-xs text-muted">
              Choose the network you want to link to your workspace. In this demo mode, you can connect any simulated handle.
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

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setConnectModalOpen(false)}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleSimulateOAuth} className="gap-1.5">
                Continue to Consent Screen →
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 p-2 bg-neutral-900 rounded-xl border border-neutral-700 text-white">
            <div className="text-center space-y-1 py-2">
              <div className="w-12 h-12 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center mx-auto text-primary">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold">Rexora Cloud Platform</h3>
              <p className="text-xs text-neutral-400">
                requests permission to manage and publish content for:
              </p>
              <p className="text-xs font-bold text-primary font-mono">{connectHandle} ({connectName})</p>
            </div>

            <div className="space-y-2 text-xs border-y border-neutral-800 py-3 text-neutral-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Publish photos, videos, reels, and stories on your behalf</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Read engagement metrics, follower analytics, and impressions</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Manage post comments and direct message responses</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" size="sm" onClick={() => setIsOAuthStep(false)} className="text-neutral-400 hover:text-white">
                Deny
              </Button>
              <Button size="sm" onClick={handleCompleteOAuth} className="gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Grant Permissions (Simulation)
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
