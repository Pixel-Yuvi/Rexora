import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, Clock3, Film, ShieldAlert } from 'lucide-react';

/**
 * Original 3-column hairline-divided architectural workflow showcase.
 * Zero floating SaaS cards, zero fake metrics — shows Rexora's real workflow pillars.
 */
export const RexoraWorkflowTrio: React.FC = () => {
  return (
    <div className="overflow-hidden border-y border-border bg-surface/50">
      <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
        {/* Pillar 1 — Multi-Channel Dispatch */}
        <article className="flex flex-col justify-between p-7 sm:p-9">
          <div className="space-y-2.5" aria-hidden="true">
            <div className="flex items-center justify-between rounded-xl border border-border bg-background px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-channel-youtube" />
                <span className="text-[13px] font-medium text-foreground">YouTube</span>
              </div>
              <span className="text-[11px] font-medium text-primary">OAuth wired</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border bg-background px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-channel-instagram" />
                <span className="text-[13px] font-medium text-foreground">Instagram</span>
              </div>
              <span className="text-[11px] font-medium text-muted">501 until keys</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border bg-background px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-channel-facebook" />
                <span className="text-[13px] font-medium text-foreground">Facebook</span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted">
                <ShieldAlert className="h-3 w-3 text-warning" />
                Planned
              </span>
            </div>
          </div>

          <div className="mt-9 flex items-end justify-between gap-4">
            <p className="text-[15px] leading-snug text-muted">
              <strong className="font-semibold text-foreground">Connected channels.</strong>{' '}
              Seven official API adapters with honest HTTP 501 guards when credentials are absent.
            </p>
            <Link
              href="/channels"
              aria-label="Explore channel connectors"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:border-primary/50 hover:text-primary"
            >
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </article>

        {/* Pillar 2 — Role-Gated Approvals */}
        <article className="flex flex-col justify-between p-7 sm:p-9">
          <div className="space-y-2.5" aria-hidden="true">
            <div className="rounded-xl border border-border bg-background px-3.5 py-2.5">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-medium text-foreground">Draft submitted</span>
                <span className="inline-flex items-center gap-1 text-warning">
                  <Clock3 className="h-3 w-3" />
                  Review
                </span>
              </div>
              <p className="mt-1 truncate text-[11.5px] text-muted">
                Winter launch reel · caption override ready
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background px-3.5 py-2.5">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-medium text-foreground">Owner gate</span>
                <span className="inline-flex items-center gap-1 text-success">
                  <CheckCircle2 className="h-3 w-3" />
                  Approved
                </span>
              </div>
              <p className="mt-1 truncate text-[11.5px] text-muted">
                Role verified in API middleware + RLS
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background/70 px-3.5 py-2 text-[11.5px] text-muted">
              5 RBAC roles · Owner, Admin, Editor, Analyst, Viewer
            </div>
          </div>

          <div className="mt-9 flex items-end justify-between gap-4">
            <p className="text-[15px] leading-snug text-muted">
              <strong className="font-semibold text-foreground">Approval queues.</strong>{' '}
              Drafts never skip straight to dispatch—every sign-off is tracked in workspace history.
            </p>
            <Link
              href="/workflows"
              aria-label="Explore publishing workflows"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:border-primary/50 hover:text-primary"
            >
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </article>

        {/* Pillar 3 — Local Clip Reframe */}
        <article className="flex flex-col justify-between p-7 sm:p-9">
          <div className="flex items-center justify-center gap-4 rounded-xl border border-border bg-sidebar px-4 py-6" aria-hidden="true">
            <div className="flex h-16 w-24 flex-col items-center justify-center rounded-lg border border-border bg-surface text-[10px] font-mono text-muted">
              <span>16:9</span>
              <span className="mt-0.5 text-[10px] text-primary">Source</span>
            </div>
            <span className="text-xs text-primary">→</span>
            <div className="flex h-20 w-12 flex-col items-center justify-between rounded-lg border border-primary/50 bg-surface p-1.5 text-[10px] font-mono text-foreground">
              <Film className="h-3 w-3 text-primary" />
              <span>9:16</span>
              <span className="h-1 w-full rounded-full bg-accent-warm" />
            </div>
          </div>

          <div className="mt-9 flex items-end justify-between gap-4">
            <p className="text-[15px] leading-snug text-muted">
              <strong className="font-semibold text-foreground">Local video studio.</strong>{' '}
              Trim shorts, style captions, and export MP4 or WAV in-tab with zero cloud uploads.
            </p>
            <Link
              href="/studio"
              aria-label="Explore Creative Studio"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:border-primary/50 hover:text-primary"
            >
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
};
