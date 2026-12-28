'use client';

import React, { useCallback, useEffect, useId, useState } from 'react';
import { useAuth } from '@/app/providers/AuthProvider';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import {
  ApiError,
  httpStorageService,
  type StorageDeviceSummary,
  type StorageProviderCatalogEntry,
} from '@/adapters/http-api-adapter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import {
  Cloud,
  ExternalLink,
  FolderOpen,
  RefreshCw,
  Send,
  ShieldAlert,
  Trash2,
} from 'lucide-react';

function formatBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || !Number.isFinite(bytes)) return 'Unavailable';
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const exp = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, exp);
  return `${value >= 10 || exp === 0 ? value.toFixed(1) : value.toFixed(2)} ${units[exp]}`;
}

function formatIstTimestamp(iso: string | null | undefined): string {
  if (!iso) return 'Not yet checked';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Not yet checked';
  const time = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
  return `${time} IST`;
}

function maskTelegramChannel(rawDestination: string | null | undefined): string {
  if (!rawDestination) return 'Private channel configured';
  const cleaned = rawDestination.replace(/^telegram:/, '');
  if (cleaned.startsWith('-100') && cleaned.length > 8) {
    return `Channel ${cleaned.slice(0, 4)}••••${cleaned.slice(-4)}`;
  }
  if (cleaned.startsWith('@')) {
    return cleaned;
  }
  return cleaned;
}

const SAMPLE_LOCAL_BYTES_USED = 14.8 * 1024 * 1024 * 1024;
const SAMPLE_LOCAL_BYTES_TOTAL = 64.0 * 1024 * 1024 * 1024;

export const StorageDevicesPanel: React.FC = () => {
  const { authMode, membership, hasCapability } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const { addToast } = useToast();

  const isAuthenticated = authMode === 'authenticated';
  const workspaceId = currentWorkspace?.id || '';
  const activeRole = currentWorkspace?.role || membership?.role;
  const canManageStorage =
    isAuthenticated &&
    (activeRole === 'owner' || (activeRole === 'admin' && hasCapability('admin_control')));

  const [providers, setProviders] = useState<StorageProviderCatalogEntry[]>([]);
  const [connections, setConnections] = useState<StorageDeviceSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);

  // Telegram connect form state; botToken is cleared immediately on submit and never persisted.
  const [showTelegramForm, setShowTelegramForm] = useState(false);
  const [botToken, setBotToken] = useState('');
  const [chatId, setChatId] = useState('');
  const [telegramFormError, setTelegramFormError] = useState<string | null>(null);

  const botTokenId = useId();
  const chatIdId = useId();
  const botTokenErrorId = useId();

  const loadStorageState = useCallback(async () => {
    if (!isAuthenticated || !workspaceId) return;
    setIsLoading(true);
    setLoadError(null);
    try {
      const [catalog, list] = await Promise.all([
        httpStorageService.listProviders(workspaceId),
        httpStorageService.listConnections(workspaceId),
      ]);
      setProviders(catalog);
      setConnections(list.connections);
      setLastCheckedAt(new Date().toISOString());
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Unable to load workspace storage connections.';
      setLoadError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, workspaceId]);

  useEffect(() => {
    if (isAuthenticated && workspaceId) {
      void loadStorageState();
    }
  }, [isAuthenticated, workspaceId, loadStorageState]);

  const localConn = connections.find((c) => c.providerId === 'local' && c.status !== 'disconnected')
    ?? connections.find((c) => c.providerId === 'local');
  const telegramConn =
    connections.find((c) => c.providerId === 'telegram_bot' && c.status !== 'disconnected') ??
    connections.find((c) => c.providerId === 'telegram_bot');
  const teraboxCatalog = providers.find((p) => p.providerId === 'terabox');

  const formatActionError = (err: unknown, fallback: string): string => {
    if (err instanceof ApiError) {
      if (err.status === 403) {
        return err.message || 'Only Workspace Owners or Admins can modify storage devices.';
      }
      return err.message || fallback;
    }
    return err instanceof Error ? err.message : fallback;
  };

  const handleConnectLocal = async () => {
    if (!workspaceId || !canManageStorage) return;
    setBusyAction('connect-local');
    try {
      await httpStorageService.connectLocal(workspaceId, {
        displayName: 'Local Filesystem',
        setAsDefault: connections.length === 0,
      });
      await loadStorageState();
      addToast({
        type: 'success',
        title: 'Local Filesystem Connected',
        message: 'Workspace storage bound to operator REXORA_LOCAL_STORAGE_DIR.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Local Connection Failed',
        message: formatActionError(err, 'Unable to connect local storage.'),
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleConnectTelegram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspaceId || !canManageStorage) return;

    const tokenToSend = botToken.trim();
    const chatToSend = chatId.trim();
    if (!tokenToSend || !chatToSend) {
      setTelegramFormError('Both bot token and private channel chat ID are required.');
      return;
    }

    // Purge secret token from component state immediately prior to network dispatch.
    setBotToken('');
    setTelegramFormError(null);
    setBusyAction('connect-telegram');

    try {
      await httpStorageService.connectTelegram(workspaceId, {
        botToken: tokenToSend,
        chatId: chatToSend,
        displayName: 'Telegram Bot Channel',
      });
      setChatId('');
      setShowTelegramForm(false);
      await loadStorageState();
      addToast({
        type: 'success',
        title: 'Telegram Bot Channel Connected',
        message: 'Verified via getMe + getChat and encrypted at rest.',
      });
    } catch (err) {
      const msg = formatActionError(err, 'Unable to verify Telegram Bot API credentials.');
      setTelegramFormError(msg);
      addToast({
        type: 'error',
        title: 'Telegram Verification Failed',
        message: msg,
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleVerify = async (conn: StorageDeviceSummary) => {
    if (!workspaceId || !canManageStorage) return;
    setBusyAction(`verify-${conn.connectionId}`);
    try {
      const result = await httpStorageService.verifyConnection(workspaceId, conn.connectionId);
      await loadStorageState();
      addToast({
        type: result.ok ? 'success' : 'warning',
        title: result.ok ? `${conn.displayName} Verified` : `${conn.displayName} Check Failed`,
        message: result.ok
          ? `Live probe passed at ${formatIstTimestamp(result.checkedAt)}.`
          : result.error || 'Provider verification failed.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Verification Failed',
        message: formatActionError(err, 'Unable to verify connection.'),
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleSetDefault = async (conn: StorageDeviceSummary) => {
    if (!workspaceId || !canManageStorage || conn.status !== 'connected') return;
    setBusyAction(`default-${conn.connectionId}`);
    try {
      await httpStorageService.setDefaultConnection(workspaceId, conn.connectionId);
      await loadStorageState();
      addToast({
        type: 'success',
        title: 'Default Target Updated',
        message: `${conn.displayName} is now the default upload destination.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Update Failed',
        message: formatActionError(err, 'Unable to update default upload target.'),
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleDisconnect = async (conn: StorageDeviceSummary) => {
    if (!workspaceId || !canManageStorage) return;
    setBusyAction(`disconnect-${conn.connectionId}`);
    try {
      await httpStorageService.disconnectConnection(workspaceId, conn.connectionId);
      await loadStorageState();
      addToast({
        type: 'info',
        title: 'Device Disconnected',
        message: `${conn.displayName} disconnected cleanly.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Disconnect Failed',
        message: formatActionError(err, 'Unable to disconnect device.'),
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleRemove = async (conn: StorageDeviceSummary) => {
    if (!workspaceId || !canManageStorage) return;
    setBusyAction(`remove-${conn.connectionId}`);
    try {
      await httpStorageService.removeConnection(workspaceId, conn.connectionId);
      await loadStorageState();
      addToast({
        type: 'info',
        title: 'Device Removed',
        message: `${conn.displayName} removed from workspace registry.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Remove Failed',
        message: formatActionError(err, 'Unable to remove device.'),
      });
    } finally {
      setBusyAction(null);
    }
  };

  const localConnected = isAuthenticated
    ? localConn?.status === 'connected'
    : true;
  const telegramConnected = isAuthenticated
    ? telegramConn?.status === 'connected'
    : true;

  const localUsedBytes = isAuthenticated
    ? (localConn?.quota.usedBytes ?? null)
    : SAMPLE_LOCAL_BYTES_USED;
  const localTotalBytes = isAuthenticated
    ? (localConn?.quota.totalBytes ?? null)
    : SAMPLE_LOCAL_BYTES_TOTAL;
  const localAvailableBytes = isAuthenticated
    ? (localConn?.quota.availableBytes ?? null)
    : SAMPLE_LOCAL_BYTES_TOTAL - SAMPLE_LOCAL_BYTES_USED;
  const localUsagePercent =
    localUsedBytes !== null && localTotalBytes !== null && localTotalBytes > 0
      ? Math.min(100, Math.max(1, Math.round((localUsedBytes / localTotalBytes) * 100)))
      : null;

  const latestOperationTime =
    lastCheckedAt ||
    localConn?.lastOperation?.at ||
    telegramConn?.lastOperation?.at;

  return (
    <div className="max-w-4xl space-y-5">
      {/* Header Strip */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 border-b border-border pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Connected devices &amp; storage
            </h2>
            {!isAuthenticated && (
              <span className="inline-flex items-center px-2 py-0.5 rounded bg-surface-elevated border border-border text-xs text-muted">
                Sample data
              </span>
            )}
          </div>
          <p className="text-xs text-muted">
            Honest multi-provider registry showing exact capabilities, paths, and API limits.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-mono tabular-nums text-muted">
            Last checked · {isAuthenticated ? formatIstTimestamp(latestOperationTime) : '14:20 IST'}
          </span>
          {isAuthenticated && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void loadStorageState()}
              disabled={isLoading || !workspaceId}
              className="min-h-[44px] sm:min-h-[36px] gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </Button>
          )}
        </div>
      </div>

      {/* Mode & RBAC Notices */}
      {!isAuthenticated && (
        <div
          role="status"
          className="flex items-start gap-2.5 py-2.5 px-3 rounded-lg bg-surface border border-border text-xs text-secondary"
        >
          <ShieldAlert className="w-4 h-4 text-accent-warm shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Previewing sample workspace storage fixtures. Sign in as a Workspace Owner or Admin to
            connect local host storage or verify live Telegram Bot API credentials.
          </span>
        </div>
      )}

      {isAuthenticated && !canManageStorage && (
        <div
          role="status"
          className="flex items-start gap-2.5 py-2.5 px-3 rounded-lg bg-surface border border-border text-xs text-secondary"
        >
          <ShieldAlert className="w-4 h-4 text-accent-warm shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Read-only view: only Workspace Owners and Admins can connect, verify, or change default
            storage devices.
          </span>
        </div>
      )}

      {isAuthenticated && loadError && (
        <div
          role="alert"
          aria-live="polite"
          className="flex items-start justify-between gap-3 py-3 px-3.5 rounded-lg bg-surface border border-danger/40 text-xs text-danger"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => void loadStorageState()}
            className="underline font-medium shrink-0 min-h-[44px] sm:min-h-0 px-1"
          >
            Retry
          </button>
        </div>
      )}

      {/* Hairline-Divided Provider Rows (Zero Nested Card Soup) */}
      <section
        aria-label="Storage providers"
        className="bg-surface border-y border-border divide-y divide-border"
      >
        {/* (a) Local Self-Hosted Filesystem */}
        <div className="py-5 px-4 sm:px-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-4 space-y-1.5">
            <div className="flex items-center gap-2.5">
              <FolderOpen className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-foreground">Local Filesystem</h3>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  localConnected
                    ? 'bg-primary'
                    : localConn?.status === 'error'
                      ? 'bg-accent-warm'
                      : 'bg-muted'
                }`}
              />
              <span
                className={`text-xs font-medium ${
                  localConnected
                    ? 'text-primary'
                    : localConn?.status === 'error'
                      ? 'text-accent-warm'
                      : 'text-muted'
                }`}
              >
                {localConnected
                  ? 'Connected'
                  : localConn?.status === 'error'
                    ? 'Configuration required'
                    : 'Not connected'}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3 min-w-0">
            <div className="space-y-0.5">
              <div className="text-xs text-muted">Workspace root path</div>
              <div className="text-xs font-mono text-foreground break-all">
                {isAuthenticated
                  ? localConn?.destination || 'Configured via REXORA_LOCAL_STORAGE_DIR on server'
                  : '/var/lib/rexora/media/summit-agency'}
              </div>
              <p className="text-[11px] text-muted">
                Host directory is operator-controlled on the server; arbitrary paths cannot be set
                from the browser.
              </p>
            </div>

            {localConnected && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums">
                  <span className="text-secondary">
                    {formatBytes(localUsedBytes)} used
                    {isAuthenticated && localConn?.quota.fileCount !== null && localConn?.quota.fileCount !== undefined
                      ? ` · ${localConn.quota.fileCount} files`
                      : ''}
                  </span>
                  <span className="text-muted">
                    {localTotalBytes !== null
                      ? `${formatBytes(localTotalBytes)} allocated`
                      : localAvailableBytes !== null
                        ? `${formatBytes(localAvailableBytes)} free`
                        : 'Disk capacity unavailable'}
                  </span>
                </div>
                {localUsagePercent !== null && (
                  <div className="w-full h-1.5 rounded-full bg-surface-elevated overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-[width]"
                      style={{ width: `${localUsagePercent}%` }}
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-3 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-end gap-2.5">
            <div className="flex items-center justify-between lg:justify-end gap-3 min-h-[44px]">
              <span className="text-xs text-secondary">Default upload target</span>
              <button
                type="button"
                role="switch"
                aria-checked={isAuthenticated ? Boolean(localConn?.isDefault) : true}
                aria-label="Default upload target for Local Filesystem"
                disabled={
                  !isAuthenticated ||
                  !canManageStorage ||
                  !localConn ||
                  localConn.status !== 'connected' ||
                  localConn.isDefault ||
                  busyAction !== null
                }
                onClick={() => localConn && void handleSetDefault(localConn)}
                className="relative inline-flex items-center justify-center min-w-[44px] min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span
                  className={`inline-flex items-center w-11 h-6 rounded-full border p-0.5 transition-colors ${
                    (isAuthenticated ? localConn?.isDefault : true)
                      ? 'bg-primary border-primary'
                      : 'bg-surface-elevated border-border'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full transition-transform ${
                      (isAuthenticated ? localConn?.isDefault : true)
                        ? 'translate-x-5 bg-primary-foreground'
                        : 'translate-x-0 bg-muted'
                    }`}
                  />
                </span>
              </button>
            </div>

            {isAuthenticated && (
              <div className="flex flex-wrap items-center justify-end gap-2">
                {!localConnected ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!canManageStorage || busyAction !== null}
                    isLoading={busyAction === 'connect-local'}
                    onClick={() => void handleConnectLocal()}
                    className="min-h-[44px] sm:min-h-[36px] w-full sm:w-auto"
                  >
                    Connect Local
                  </Button>
                ) : (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={!canManageStorage || busyAction !== null}
                      isLoading={busyAction === `verify-${localConn?.connectionId}`}
                      onClick={() => localConn && void handleVerify(localConn)}
                      className="min-h-[44px] sm:min-h-[36px]"
                    >
                      Verify connection
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={!canManageStorage || busyAction !== null}
                      isLoading={busyAction === `disconnect-${localConn?.connectionId}`}
                      onClick={() => localConn && void handleDisconnect(localConn)}
                      className="min-h-[44px] sm:min-h-[36px] text-muted"
                    >
                      Disconnect
                    </Button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* (b) Official Telegram Bot API */}
        <div className="py-5 px-4 sm:px-5 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-4 space-y-1.5">
              <div className="flex items-center gap-2.5">
                <Send className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-foreground">Telegram Bot Channel</h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    telegramConnected ? 'bg-primary' : 'bg-muted'
                  }`}
                />
                <span
                  className={`text-xs font-medium ${
                    telegramConnected ? 'text-primary' : 'text-muted'
                  }`}
                >
                  {telegramConnected ? 'Connected' : 'Not connected'}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-surface-elevated border border-border text-[11px] text-secondary">
                  Official Bot API
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-2 min-w-0">
              <div className="space-y-0.5">
                <div className="text-xs text-muted">Private channel ID</div>
                <div className="text-xs font-mono tabular-nums text-foreground">
                  {isAuthenticated
                    ? telegramConnected
                      ? maskTelegramChannel(telegramConn?.destination)
                      : 'No bot channel connected'
                    : maskTelegramChannel('-1001948271042')}
                </div>
                {isAuthenticated &&
                  telegramConnected &&
                  typeof telegramConn?.metadata?.botUsername === 'string' && (
                    <div className="text-[11px] font-mono text-muted">
                      Bot: @{telegramConn.metadata.botUsername}
                    </div>
                  )}
              </div>
              <p className="text-xs text-muted">
                50 MB max upload · 20 MB max download · Quota unavailable from API
              </p>
            </div>

            <div className="lg:col-span-3 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-end gap-2">
              {isAuthenticated && telegramConnected && telegramConn && (
                <div className="flex items-center justify-between lg:justify-end gap-3 min-h-[44px]">
                  <span className="text-xs text-secondary">Default upload target</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={telegramConn.isDefault}
                    aria-label="Default upload target for Telegram Bot Channel"
                    disabled={!canManageStorage || telegramConn.isDefault || busyAction !== null}
                    onClick={() => void handleSetDefault(telegramConn)}
                    className="relative inline-flex items-center justify-center min-w-[44px] min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span
                      className={`inline-flex items-center w-11 h-6 rounded-full border p-0.5 transition-colors ${
                        telegramConn.isDefault
                          ? 'bg-primary border-primary'
                          : 'bg-surface-elevated border-border'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full transition-transform ${
                          telegramConn.isDefault
                            ? 'translate-x-5 bg-primary-foreground'
                            : 'translate-x-0 bg-muted'
                        }`}
                      />
                    </span>
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2">
                {!isAuthenticated ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled
                    className="min-h-[44px] sm:min-h-[36px] w-full sm:w-auto"
                  >
                    Verify connection
                  </Button>
                ) : telegramConnected && telegramConn ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={!canManageStorage || busyAction !== null}
                      isLoading={busyAction === `verify-${telegramConn.connectionId}`}
                      onClick={() => void handleVerify(telegramConn)}
                      className="min-h-[44px] sm:min-h-[36px]"
                    >
                      Verify connection
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={!canManageStorage || busyAction !== null}
                      isLoading={busyAction === `disconnect-${telegramConn.connectionId}`}
                      onClick={() => void handleDisconnect(telegramConn)}
                      className="min-h-[44px] sm:min-h-[36px] text-muted"
                    >
                      Disconnect
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Remove Telegram Bot Channel"
                      disabled={!canManageStorage || busyAction !== null}
                      onClick={() => void handleRemove(telegramConn)}
                      className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] text-muted hover:text-danger"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!canManageStorage || busyAction !== null}
                    onClick={() => setShowTelegramForm((prev) => !prev)}
                    aria-expanded={showTelegramForm}
                    className="min-h-[44px] sm:min-h-[36px] w-full sm:w-auto"
                  >
                    {showTelegramForm ? 'Cancel setup' : 'Connect Bot API'}
                  </Button>
                )}
              </div>
            </div>
          </div>

          {isAuthenticated && showTelegramForm && canManageStorage && (
            <form
              onSubmit={handleConnectTelegram}
              className="pt-4 border-t border-border/70 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
              noValidate
            >
              <div className="sm:col-span-5 space-y-1">
                <label htmlFor={botTokenId} className="block text-xs font-medium text-secondary">
                  BotFather token <span aria-hidden="true">*</span>
                </label>
                <Input
                  id={botTokenId}
                  type="password"
                  value={botToken}
                  onChange={(e) => setBotToken(e.target.value)}
                  placeholder="123456789:AA..."
                  autoComplete="off"
                  spellCheck={false}
                  aria-required="true"
                  aria-invalid={Boolean(telegramFormError)}
                  aria-describedby={telegramFormError ? botTokenErrorId : undefined}
                  className="min-h-[44px] sm:min-h-[40px] font-mono text-xs"
                />
              </div>

              <div className="sm:col-span-4 space-y-1">
                <label htmlFor={chatIdId} className="block text-xs font-medium text-secondary">
                  Private channel chat ID <span aria-hidden="true">*</span>
                </label>
                <Input
                  id={chatIdId}
                  type="text"
                  value={chatId}
                  onChange={(e) => setChatId(e.target.value)}
                  placeholder="-1001234567890 or @channel"
                  autoComplete="off"
                  spellCheck={false}
                  aria-required="true"
                  aria-invalid={Boolean(telegramFormError)}
                  aria-describedby={telegramFormError ? botTokenErrorId : undefined}
                  className="min-h-[44px] sm:min-h-[40px] font-mono text-xs"
                />
              </div>

              <div className="sm:col-span-3 flex justify-end">
                <Button
                  type="submit"
                  variant="outline"
                  size="md"
                  disabled={busyAction !== null}
                  isLoading={busyAction === 'connect-telegram'}
                  className="w-full min-h-[44px] sm:min-h-[40px]"
                >
                  Verify &amp; Connect
                </Button>
              </div>

              <div className="sm:col-span-12 space-y-1">
                <p className="text-[11px] text-muted">
                  Encrypted immediately with AES-256-GCM on the server; tokens are cleared from
                  browser memory on submission and never stored in localStorage.
                </p>
                {telegramFormError && (
                  <p id={botTokenErrorId} role="alert" className="text-xs text-danger">
                    {telegramFormError}
                  </p>
                )}
              </div>
            </form>
          )}
        </div>

        {/* (c) TeraBox — Honest Pending Official API State */}
        <div className="py-5 px-4 sm:px-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-4 space-y-1.5">
            <div className="flex items-center gap-2.5">
              <Cloud className="w-4 h-4 text-muted shrink-0" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-foreground">TeraBox</h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-accent-warm shrink-0" />
              <span className="text-xs font-medium text-accent-warm">Official API pending</span>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-2 min-w-0">
            <p className="text-xs text-secondary">
              Awaiting official enterprise API access — no password or cookie sign-in
            </p>
            <p className="text-[11px] text-muted">
              {teraboxCatalog?.capabilities.notes ||
                'Integration stays disabled until approved official enterprise credentials are configured.'}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-0.5">
              <a
                href="https://www.terabox.com/integrations"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-0 text-xs font-medium text-primary hover:underline"
              >
                <span>Official integrations</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <a
                href="https://www.terabox.com/terms/duty"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-0 text-xs font-medium text-muted hover:text-foreground hover:underline"
              >
                <span>Acceptable use terms</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-3 flex items-center justify-end">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled
              aria-disabled="true"
              className="min-h-[44px] sm:min-h-[36px] w-full sm:w-auto cursor-not-allowed"
            >
              Connect
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};
