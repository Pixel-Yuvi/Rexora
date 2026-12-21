'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import {
  ChevronDown,
  ChevronUp,
  Check,
  Copy,
  KeyRound,
  Lock,
  ShieldAlert,
} from 'lucide-react';

export type ExtendedSocialPlatform =
  | 'youtube'
  | 'instagram'
  | 'facebook'
  | 'tiktok'
  | 'x'
  | 'linkedin'
  | 'twitch';

export interface PlatformMeta {
  id: ExtendedSocialPlatform;
  label: string;
  shortCode: string;
  sandboxHandle: string;
  sandboxDisplayName: string;
  apiLabel: string;
  requiredEnvVars: readonly string[];
  envNotes: string;
  connectorNote: string;
}

/**
 * Exact platform metadata and backend env var names verified from:
 * - server/src/services/socialAccountService.ts (PLATFORM_ENV_MAP)
 * - server/src/integrations/{platform}/{platform}Connector.ts
 */
export const PLATFORM_REGISTRY: readonly PlatformMeta[] = [
  {
    id: 'youtube',
    label: 'YouTube',
    shortCode: 'YT',
    sandboxHandle: '@SummitHQ-sandbox',
    sandboxDisplayName: 'Summit YouTube (Sandbox)',
    apiLabel: 'YouTube Data API v3',
    requiredEnvVars: ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET'],
    envNotes: 'Read by YouTubeConnector and PLATFORM_ENV_MAP.',
    connectorNote: '501 PROVIDER_TRANSPORT_NOT_IMPLEMENTED guard active.',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    shortCode: 'IG',
    sandboxHandle: '@summitgear-sandbox',
    sandboxDisplayName: 'Summit Instagram (Sandbox)',
    apiLabel: 'Instagram Graph API',
    requiredEnvVars: ['META_APP_ID', 'META_APP_SECRET'],
    envNotes: 'Service also accepts FACEBOOK_APP_ID / FACEBOOK_APP_SECRET aliases.',
    connectorNote:
      'Connector constructor still uses placeholder defaults; 501 guard active.',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    shortCode: 'FB',
    sandboxHandle: '@SummitPage-sandbox',
    sandboxDisplayName: 'Summit Facebook (Sandbox)',
    apiLabel: 'Facebook Pages API',
    requiredEnvVars: ['META_APP_ID', 'META_APP_SECRET'],
    envNotes: 'Service also accepts FACEBOOK_APP_ID / FACEBOOK_APP_SECRET aliases.',
    connectorNote:
      'Connector constructor still uses placeholder defaults; 501 guard active.',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    shortCode: 'TT',
    sandboxHandle: '@summittiktok-sandbox',
    sandboxDisplayName: 'Summit TikTok (Sandbox)',
    apiLabel: 'TikTok Content Posting API',
    requiredEnvVars: ['TIKTOK_CLIENT_KEY', 'TIKTOK_CLIENT_SECRET'],
    envNotes: 'Connector reads TIKTOK_CLIENT_KEY.',
    connectorNote: '501 PROVIDER_TRANSPORT_NOT_IMPLEMENTED guard active.',
  },
  {
    id: 'x',
    label: 'X',
    shortCode: 'X',
    sandboxHandle: '@summithq_x-sandbox',
    sandboxDisplayName: 'Summit X (Sandbox)',
    apiLabel: 'X API v2 (OAuth 2.0 PKCE)',
    requiredEnvVars: ['X_CLIENT_ID', 'X_CLIENT_SECRET'],
    envNotes: 'Connector reads X_CLIENT_ID.',
    connectorNote: '501 PROVIDER_TRANSPORT_NOT_IMPLEMENTED guard active.',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    shortCode: 'IN',
    sandboxHandle: '@summit-linkedin-sandbox',
    sandboxDisplayName: 'Summit LinkedIn (Sandbox)',
    apiLabel: 'LinkedIn Marketing / OAuth v2',
    requiredEnvVars: ['LINKEDIN_CLIENT_ID', 'LINKEDIN_CLIENT_SECRET'],
    envNotes: 'Connector reads LINKEDIN_CLIENT_ID.',
    connectorNote: '501 PROVIDER_TRANSPORT_NOT_IMPLEMENTED guard active.',
  },
  {
    id: 'twitch',
    label: 'Twitch',
    shortCode: 'TW',
    sandboxHandle: '@summitlive-sandbox',
    sandboxDisplayName: 'Summit Twitch (Sandbox)',
    apiLabel: 'Twitch Helix API',
    requiredEnvVars: ['TWITCH_CLIENT_ID', 'TWITCH_CLIENT_SECRET'],
    envNotes: 'Connector reads TWITCH_CLIENT_ID.',
    connectorNote: '501 PROVIDER_TRANSPORT_NOT_IMPLEMENTED guard active.',
  },
] as const;

const SHARED_SERVER_ENV_VARS: ReadonlyArray<{
  name: string;
  requirement: string;
}> = [
  {
    name: 'TOKEN_ENCRYPTION_KEY',
    requirement: 'Required in production (32-byte / 64-char hex for AES-256-GCM token storage)',
  },
  {
    name: 'OAUTH_STATE_SECRET',
    requirement: 'Optional (defaults to HKDF-derived key from TOKEN_ENCRYPTION_KEY)',
  },
];

export const PLATFORM_META_MAP: Record<ExtendedSocialPlatform, PlatformMeta> =
  Object.fromEntries(PLATFORM_REGISTRY.map((entry) => [entry.id, entry])) as Record<
    ExtendedSocialPlatform,
    PlatformMeta
  >;

export function getPlatformMeta(platform: string): {
  label: string;
  shortCode: string;
} {
  const known = PLATFORM_META_MAP[platform as ExtendedSocialPlatform];
  if (known) {
    return { label: known.label.toUpperCase(), shortCode: known.shortCode };
  }
  const upper = platform.toUpperCase();
  return { label: upper, shortCode: upper.slice(0, 2) };
}

export const OAuthSetupChecklist: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const { addToast } = useToast();

  const buildTemplate = (vars: readonly string[]) => vars.map((name) => `${name}=`).join('\n');

  const handleCopy = async (id: string, vars: readonly string[], label: string) => {
    try {
      await navigator.clipboard.writeText(buildTemplate(vars));
      setCopiedKey(id);
      setTimeout(() => setCopiedKey(null), 1600);
      addToast({
        type: 'info',
        title: 'Env Var Names Copied',
        message: `Copied blank ${label} template (variable names only, zero values).`,
      });
    } catch {
      addToast({
        type: 'error',
        title: 'Clipboard Unavailable',
        message: 'Copy the variable names directly from the checklist.',
      });
    }
  };

  const allTemplateVars = Array.from(
    new Set([
      ...SHARED_SERVER_ENV_VARS.map((v) => v.name),
      ...PLATFORM_REGISTRY.flatMap((p) => p.requiredEnvVars),
    ]),
  );

  return (
    <Card className="border-border bg-surface overflow-hidden">
      <CardHeader className="py-3.5 px-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            className="flex items-start sm:items-center gap-2.5 text-left min-w-0 group"
          >
            <div className="w-8 h-8 rounded-lg bg-surface-elevated border border-border flex items-center justify-center shrink-0 text-primary">
              <KeyRound className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="text-sm font-semibold group-hover:text-primary transition-colors">
                  Live OAuth Setup Checklist
                </CardTitle>
                <Badge variant="warning" className="text-[10px] px-2 py-0">
                  501 Transport Guard Active
                </Badge>
                <Badge variant="neutral" className="text-[10px] px-2 py-0">
                  7 Connectors
                </Badge>
              </div>
              <CardDescription className="text-[11px] font-mono mt-0.5">
                Required backend server/.env variable names per provider (no secrets or values shown)
              </CardDescription>
            </div>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleCopy('all', allTemplateVars, 'all-platform')}
              className="text-xs gap-1.5 h-8"
            >
              {copiedKey === 'all' ? (
                <Check className="w-3.5 h-3.5 text-success" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              Copy Blank Template
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen((prev) => !prev)}
              className="h-8 px-2 text-muted hover:text-foreground"
              aria-label={isOpen ? 'Collapse OAuth setup checklist' : 'Expand OAuth setup checklist'}
            >
              {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </CardHeader>

      {isOpen && (
        <CardContent className="pt-0 px-4 pb-4 space-y-4 border-t border-border/60">
          <div className="mt-3 p-3 rounded-lg border border-warning/35 bg-warning/10 text-xs flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-warning shrink-0 mt-0.5" />
            <div className="space-y-1 text-foreground">
              <p className="font-semibold">Honest Integration Status</p>
              <p className="text-muted leading-relaxed">
                All 7 backend connectors are registered, but live provider HTTP transport is not
                implemented yet. Publishing, analytics, and non-sandbox exchanges return{' '}
                <code className="font-mono text-[11px] text-warning bg-background/60 px-1 py-0.5 rounded">
                  501 PROVIDER_TRANSPORT_NOT_IMPLEMENTED
                </code>{' '}
                by design. Rexora never asks for social-media passwords.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {PLATFORM_REGISTRY.map((platform) => (
              <div
                key={platform.id}
                className="rounded-xl border border-border bg-surface-elevated/60 p-3 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-primary/10 border border-primary/25 text-primary font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                      {platform.shortCode}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">
                        {platform.label}
                      </p>
                      <p className="text-[10px] font-mono text-muted truncate">
                        {platform.apiLabel}
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      void handleCopy(platform.id, platform.requiredEnvVars, platform.label)
                    }
                    className="h-6 px-2 text-[10px] font-mono text-muted hover:text-primary gap-1 shrink-0"
                    title={`Copy ${platform.label} env var names`}
                  >
                    {copiedKey === platform.id ? (
                      <Check className="w-3 h-3 text-success" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    Copy
                  </Button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {platform.requiredEnvVars.map((varName) => (
                    <code
                      key={varName}
                      className="px-1.5 py-0.5 rounded bg-background/70 border border-border text-[10px] font-mono text-foreground"
                    >
                      {varName}
                    </code>
                  ))}
                </div>

                <p className="text-[10px] text-muted leading-snug">{platform.envNotes}</p>
                <p className="text-[10px] font-mono text-warning/90">{platform.connectorNote}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-border bg-surface-elevated/40 p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <Lock className="w-3.5 h-3.5 text-primary" />
              <span>Shared Server Security Variables (server/.env only)</span>
            </div>
            <div className="space-y-1.5">
              {SHARED_SERVER_ENV_VARS.map((item) => (
                <div
                  key={item.name}
                  className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-[11px]"
                >
                  <code className="px-1.5 py-0.5 rounded bg-background/70 border border-border font-mono text-[10px] text-foreground w-fit shrink-0">
                    {item.name}
                  </code>
                  <span className="text-muted">{item.requirement}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
};
