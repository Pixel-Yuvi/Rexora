'use client';

import React, { useMemo, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Post, PostStatus } from '@/types/posts';
import {
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  Grid3X3,
  LayoutGrid,
} from 'lucide-react';

const DAYS_ORDER = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
const DAY_INDEX_MAP: Record<string, number> = {
  Mon: 0,
  Tue: 1,
  Wed: 2,
  Thu: 3,
  Fri: 4,
  Sat: 5,
  Sun: 6,
};
const HOURS = Array.from({ length: 24 }, (_, idx) => idx);
const IST_TIMEZONE = 'Asia/Kolkata';

const STATUS_STYLE_MAP: Record<PostStatus, { label: string; badgeClass: string }> = {
  scheduled: {
    label: 'Scheduled',
    badgeClass: 'bg-primary/90 text-primary-foreground border-primary/40',
  },
  published: {
    label: 'Published',
    badgeClass: 'bg-emerald-500/90 text-zinc-950 border-emerald-400/50',
  },
  draft: {
    label: 'Draft',
    badgeClass: 'bg-zinc-900/85 text-zinc-200 border-white/20',
  },
  pending_approval: {
    label: 'Pending',
    badgeClass: 'bg-amber-400/90 text-zinc-950 border-amber-300/60',
  },
  approved: {
    label: 'Approved',
    badgeClass: 'bg-sky-400/90 text-zinc-950 border-sky-300/60',
  },
  rejected: {
    label: 'Rejected',
    badgeClass: 'bg-danger/90 text-white border-danger/40',
  },
  publishing: {
    label: 'Publishing',
    badgeClass: 'bg-primary/80 text-primary-foreground border-primary/40',
  },
  failed: {
    label: 'Failed',
    badgeClass: 'bg-danger/90 text-white border-danger/40',
  },
  cancelled: {
    label: 'Cancelled',
    badgeClass: 'bg-zinc-800/85 text-zinc-300 border-white/15',
  },
};

function isRecommendedQuietWindow(dayIdx: number, hour: number): boolean {
  const isWeekend = dayIdx >= 5;
  if (isWeekend) {
    return hour >= 10 && hour <= 11;
  }
  return (hour >= 9 && hour <= 10) || (hour >= 18 && hour <= 20);
}

function getIstDayAndHour(isoString: string): { dayIdx: number; hour: number } | null {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: IST_TIMEZONE,
    weekday: 'short',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(d);

  const weekday = parts.find((p) => p.type === 'weekday')?.value ?? '';
  const hourStr = parts.find((p) => p.type === 'hour')?.value ?? '';
  const dayIdx = DAY_INDEX_MAP[weekday];
  const hour = Number.parseInt(hourStr, 10);
  if (dayIdx === undefined || Number.isNaN(hour) || hour < 0 || hour > 23) {
    return null;
  }
  return { dayIdx, hour };
}

function formatIstTimestamp(isoString: string): string {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIMEZONE,
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(d);
}

function formatHourLabel(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

interface CalendarInsightsStripProps {
  posts: Post[];
  accountHandle?: string;
  onInspectPost: (postId: string) => void;
  onScheduleAtTime?: (timeHHMM: string) => void;
}

export const CalendarInsightsStrip: React.FC<CalendarInsightsStripProps> = ({
  posts,
  accountHandle = '@summitgear',
  onInspectPost,
  onScheduleAtTime,
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const [activeView, setActiveView] = useState<'grid' | 'heatmap'>('grid');
  const [gridScope, setGridScope] = useState<'instagram' | 'all'>('instagram');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [selectedCell, setSelectedCell] = useState<{ dayIdx: number; hour: number }>({
    dayIdx: 3,
    hour: 18,
  });

  const gridPosts = useMemo(() => {
    const candidatePool = posts.filter((p) => {
      if (p.status === 'cancelled') return false;
      if (gridScope === 'instagram') {
        return p.targetChannels.some((c) => c.platform === 'instagram');
      }
      return Boolean(p.thumbnailUrl || p.mediaUrls.length > 0 || p.scheduledAt);
    });

    const rank = (status: PostStatus): number => {
      if (status === 'scheduled' || status === 'pending_approval' || status === 'approved') {
        return 0;
      }
      if (status === 'draft') return 1;
      if (status === 'published') return 2;
      return 3;
    };

    return [...candidatePool]
      .sort((a, b) => {
        const rankDiff = rank(a.status) - rank(b.status);
        if (rankDiff !== 0) return rankDiff;
        const tsA = Date.parse(a.scheduledAt || a.publishedAt || a.createdAt) || 0;
        const tsB = Date.parse(b.scheduledAt || b.publishedAt || b.createdAt) || 0;
        return tsB - tsA;
      })
      .slice(0, 9);
  }, [posts, gridScope]);

  const activeGridPost = useMemo(() => {
    if (selectedPostId) {
      const found = gridPosts.find((p) => p.id === selectedPostId);
      if (found) return found;
    }
    return gridPosts[0] ?? null;
  }, [gridPosts, selectedPostId]);

  const heatmap = useMemo(() => {
    const matrix: Post[][][] = Array.from({ length: 7 }, () =>
      Array.from({ length: 24 }, () => []),
    );
    let mappedCount = 0;
    let maxCount = 0;
    let quietOpenCount = 0;
    let busiest: { dayIdx: number; hour: number; count: number } | null = null;

    for (const post of posts) {
      if (!post.scheduledAt) continue;
      const slot = getIstDayAndHour(post.scheduledAt);
      if (!slot) continue;
      const bucket = matrix[slot.dayIdx]?.[slot.hour];
      if (!bucket) continue;
      bucket.push(post);
      mappedCount += 1;
      if (bucket.length > maxCount) {
        maxCount = bucket.length;
        busiest = { dayIdx: slot.dayIdx, hour: slot.hour, count: bucket.length };
      }
    }

    for (let d = 0; d < 7; d++) {
      for (let h = 0; h < 24; h++) {
        if (isRecommendedQuietWindow(d, h) && (matrix[d]?.[h]?.length ?? 0) === 0) {
          quietOpenCount += 1;
        }
      }
    }

    return { matrix, mappedCount, maxCount, quietOpenCount, busiest };
  }, [posts]);

  const selectedCellPosts = heatmap.matrix[selectedCell.dayIdx]?.[selectedCell.hour] ?? [];
  const selectedCellIsQuiet =
    isRecommendedQuietWindow(selectedCell.dayIdx, selectedCell.hour) &&
    selectedCellPosts.length === 0;

  return (
    <Card className="border-border bg-surface overflow-hidden">
      <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            className="inline-flex items-center gap-2 text-left group"
          >
            <LayoutGrid className="w-4 h-4 text-primary shrink-0" />
            <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
              Feed Preview &amp; Queue Heatmap
            </span>
          </button>
          <Badge variant="neutral" className="text-[9px] px-2 py-0">
            Schedule Cadence · Not Live Audience Data
          </Badge>
          <span className="text-[11px] font-mono text-muted">
            {gridPosts.length} grid tiles · {heatmap.mappedCount} scheduled slots
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isOpen && (
            <div className="flex items-center bg-surface-elevated p-0.5 rounded-lg border border-border">
              <button
                type="button"
                onClick={() => setActiveView('grid')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                  activeView === 'grid'
                    ? 'bg-primary text-primary-foreground font-semibold'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                <Grid3X3 className="w-3.5 h-3.5" />
                3×3 Grid
              </button>
              <button
                type="button"
                onClick={() => setActiveView('heatmap')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                  activeView === 'heatmap'
                    ? 'bg-primary text-primary-foreground font-semibold'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                <CalendarClock className="w-3.5 h-3.5" />
                7×24 Heatmap
              </button>
            </div>
          )}

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsOpen((prev) => !prev)}
            className="h-7 px-2 text-muted hover:text-foreground"
            aria-label={isOpen ? 'Collapse calendar insights strip' : 'Expand calendar insights strip'}
          >
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {isOpen && (
        <CardContent className="p-4">
          {activeView === 'grid' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Phone-width 3x3 Visual Feed Preview */}
              <div className="lg:col-span-5 flex flex-col items-center">
                <div className="w-full max-w-[336px] rounded-[24px] border border-border bg-background/80 p-3 shadow-lg space-y-2.5">
                  <div className="flex items-center justify-between px-1">
                    <div>
                      <p className="text-xs font-semibold text-foreground">{accountHandle}</p>
                      <p className="text-[10px] font-mono text-muted">
                        Upcoming -&gt; Published
                      </p>
                    </div>
                    <div className="flex items-center bg-surface-elevated rounded-md p-0.5 border border-border text-[10px] font-mono">
                      <button
                        type="button"
                        onClick={() => setGridScope('instagram')}
                        className={`px-1.5 py-0.5 rounded transition-colors ${
                          gridScope === 'instagram'
                            ? 'bg-primary text-primary-foreground font-semibold'
                            : 'text-muted hover:text-foreground'
                        }`}
                      >
                        IG
                      </button>
                      <button
                        type="button"
                        onClick={() => setGridScope('all')}
                        className={`px-1.5 py-0.5 rounded transition-colors ${
                          gridScope === 'all'
                            ? 'bg-primary text-primary-foreground font-semibold'
                            : 'text-muted hover:text-foreground'
                        }`}
                      >
                        All
                      </button>
                    </div>
                  </div>

                  {gridPosts.length === 0 ? (
                    <div className="py-12 px-4 rounded-xl border border-dashed border-border text-center text-xs text-muted">
                      No matching posts yet. Switch to <strong className="text-foreground">All</strong>{' '}
                      or schedule a post to preview the 3×3 grid.
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-1.5">
                      {gridPosts.map((post) => {
                        const isSelected = activeGridPost?.id === post.id;
                        const statusMeta = STATUS_STYLE_MAP[post.status];
                        const imgSrc = post.thumbnailUrl;
                        const showImage = Boolean(imgSrc && !failedImages[post.id]);
                        return (
                          <button
                            key={post.id}
                            type="button"
                            onClick={() => setSelectedPostId(post.id)}
                            className={`relative aspect-square rounded-lg overflow-hidden border text-left transition-all focus:outline-none ${
                              isSelected
                                ? 'border-primary ring-2 ring-primary/60'
                                : 'border-border/70 hover:border-primary/50'
                            }`}
                          >
                            {showImage ? (
                              <img
                                src={imgSrc}
                                alt={post.masterCaption.slice(0, 60)}
                                onError={() =>
                                  setFailedImages((prev) => ({ ...prev, [post.id]: true }))
                                }
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-primary/25 via-surface-elevated to-amber-500/20 p-1.5 flex items-end">
                                <span className="text-[9px] text-foreground/85 line-clamp-3 leading-tight font-medium">
                                  {post.masterCaption}
                                </span>
                              </div>
                            )}

                            <div className="absolute inset-x-0 top-0 p-1 bg-gradient-to-b from-black/65 to-transparent flex items-center justify-between gap-1">
                              <span
                                className={`px-1 py-0.5 rounded text-[8px] font-mono font-semibold border leading-none ${statusMeta.badgeClass}`}
                              >
                                {statusMeta.label}
                              </span>
                            </div>
                          </button>
                        );
                      })}

                      {Array.from({ length: Math.max(0, 9 - gridPosts.length) }).map((_, idx) => (
                        <div
                          key={`placeholder_${idx}`}
                          className="aspect-square rounded-lg border border-dashed border-border/50 bg-surface-elevated/25"
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Selected Tile Inspector */}
              <div className="lg:col-span-7 space-y-3">
                {activeGridPost ? (
                  <div className="rounded-xl border border-border bg-surface-elevated/55 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={
                            activeGridPost.status === 'published'
                              ? 'success'
                              : activeGridPost.status === 'scheduled'
                                ? 'info'
                                : activeGridPost.status === 'failed'
                                  ? 'danger'
                                  : 'warning'
                          }
                        >
                          {STATUS_STYLE_MAP[activeGridPost.status].label}
                        </Badge>
                        {activeGridPost.targetChannels.map((ch) => (
                          <span
                            key={`${activeGridPost.id}_${ch.channelId}_${ch.platform}`}
                            className="px-2 py-0.5 rounded bg-background/70 border border-border text-[10px] font-mono text-muted uppercase"
                          >
                            {ch.platform} · {ch.handle}
                          </span>
                        ))}
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onInspectPost(activeGridPost.id)}
                        className="h-7 px-2.5 text-xs gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Open in Drawer
                      </Button>
                    </div>

                    <p className="text-xs text-foreground leading-relaxed">
                      {activeGridPost.masterCaption}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-border/60 text-[11px] font-mono text-muted">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-primary" />
                        {activeGridPost.scheduledAt
                          ? `${formatIstTimestamp(activeGridPost.scheduledAt)} IST`
                          : activeGridPost.publishedAt
                            ? `Published ${formatIstTimestamp(activeGridPost.publishedAt)} IST`
                            : 'Unscheduled Draft'}
                      </span>
                      <span>Author: {activeGridPost.authorName}</span>
                      <span>ID: {activeGridPost.id}</span>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-border p-6 text-xs text-muted">
                    Select any grid tile to inspect its caption, channels, and schedule timestamp.
                  </div>
                )}

                <p className="text-[11px] text-muted leading-relaxed">
                  Click any square in the phone frame to preview caption balance and visual rhythm
                  before dispatch. Tiles are ordered upcoming first, then drafts and published posts.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Summary Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
                  <span className="px-2 py-1 rounded-md bg-surface-elevated border border-border text-foreground">
                    Mapped: <strong>{heatmap.mappedCount}</strong> scheduled posts
                  </span>
                  <span className="px-2 py-1 rounded-md bg-surface-elevated border border-border text-foreground">
                    Busiest:{' '}
                    <strong>
                      {heatmap.busiest
                        ? `${DAYS_ORDER[heatmap.busiest.dayIdx]} ${formatHourLabel(heatmap.busiest.hour)} (${heatmap.busiest.count})`
                        : 'None'}
                    </strong>
                  </span>
                  <span className="px-2 py-1 rounded-md bg-surface-elevated border border-border text-amber-300">
                    Open quiet windows: <strong>{heatmap.quietOpenCount}</strong>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono text-muted">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm bg-surface-elevated border border-border/60" />
                    0 posts
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm bg-amber-400/15 border border-dashed border-amber-400/60" />
                    Quiet window
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm bg-primary/45 border border-primary/60" />
                    1+ queued
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm bg-primary border border-primary" />
                    Peak queue
                  </span>
                </div>
              </div>

              {/* 7x24 IST Heatmap Matrix */}
              <div className="overflow-x-auto pb-1">
                <div className="min-w-[700px] space-y-1">
                  <div className="grid grid-cols-[44px_repeat(24,minmax(0,1fr))] gap-1 text-[9px] font-mono text-muted">
                    <span className="text-right pr-1">IST</span>
                    {HOURS.map((hour) => (
                      <span key={hour} className="text-center">
                        {hour % 3 === 0 ? String(hour).padStart(2, '0') : ''}
                      </span>
                    ))}
                  </div>

                  {DAYS_ORDER.map((dayLabel, dayIdx) => (
                    <div
                      key={dayLabel}
                      className="grid grid-cols-[44px_repeat(24,minmax(0,1fr))] gap-1 items-center"
                    >
                      <span className="text-[10px] font-mono font-semibold text-muted text-right pr-1.5">
                        {dayLabel}
                      </span>
                      {HOURS.map((hour) => {
                        const cellPosts = heatmap.matrix[dayIdx]?.[hour] ?? [];
                        const count = cellPosts.length;
                        const isQuiet = isRecommendedQuietWindow(dayIdx, hour) && count === 0;
                        const isSelected =
                          selectedCell.dayIdx === dayIdx && selectedCell.hour === hour;
                        const intensity =
                          heatmap.maxCount > 0 ? count / heatmap.maxCount : 0;

                        const cellClass =
                          count === 0
                            ? isQuiet
                              ? 'bg-amber-400/15 border-dashed border-amber-400/55 hover:border-amber-300'
                              : 'bg-surface-elevated/60 border-border/50 hover:border-primary/40'
                            : intensity >= 0.75
                              ? 'bg-primary border-primary text-primary-foreground'
                              : intensity >= 0.4
                                ? 'bg-primary/65 border-primary/80 text-primary-foreground'
                                : 'bg-primary/35 border-primary/50 text-foreground';

                        return (
                          <button
                            key={`${dayLabel}_${hour}`}
                            type="button"
                            onClick={() => setSelectedCell({ dayIdx, hour })}
                            title={`${dayLabel} ${formatHourLabel(hour)} IST — ${count} scheduled${isQuiet ? ' (suggested quiet window)' : ''}`}
                            aria-label={`${dayLabel} ${formatHourLabel(hour)} IST, ${count} scheduled posts${isQuiet ? ', suggested quiet window' : ''}`}
                            className={`h-6 rounded-sm border text-[9px] font-mono font-semibold transition-all flex items-center justify-center ${cellClass} ${
                              isSelected ? 'ring-2 ring-foreground/80 ring-offset-1 ring-offset-background' : ''
                            }`}
                          >
                            {count > 0 ? count : ''}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>

              {/* Selected Heatmap Slot Details */}
              <div className="rounded-xl border border-border bg-surface-elevated/55 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-foreground">
                      {DAYS_ORDER[selectedCell.dayIdx]} {formatHourLabel(selectedCell.hour)}–
                      {String(selectedCell.hour).padStart(2, '0')}:59 IST
                    </span>
                    <Badge
                      variant={
                        selectedCellPosts.length > 0
                          ? 'info'
                          : selectedCellIsQuiet
                            ? 'warning'
                            : 'neutral'
                      }
                      className="text-[9px] px-1.5 py-0"
                    >
                      {selectedCellPosts.length > 0
                        ? `${selectedCellPosts.length} Queued`
                        : selectedCellIsQuiet
                          ? 'Suggested Quiet Window'
                          : 'Open Slot'}
                    </Badge>
                  </div>
                  {selectedCellPosts.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedCellPosts.map((post) => (
                        <button
                          key={post.id}
                          type="button"
                          onClick={() => onInspectPost(post.id)}
                          className="text-[11px] px-2 py-0.5 rounded border border-border bg-background/70 text-foreground hover:border-primary/60 transition-colors truncate max-w-[260px]"
                        >
                          {post.masterCaption}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-muted">
                      Derived from this workspace&apos;s <code className="font-mono">scheduledAt</code>{' '}
                      timestamps converted to <code className="font-mono">Asia/Kolkata</code>. Quiet
                      window outlines mark empty standard posting hours, not live audience telemetry.
                    </p>
                  )}
                </div>

                {onScheduleAtTime && selectedCellPosts.length === 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onScheduleAtTime(formatHourLabel(selectedCell.hour))}
                    className="h-7 px-2.5 text-xs shrink-0"
                  >
                    Use {formatHourLabel(selectedCell.hour)}
                  </Button>
                )}
              </div>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
};
