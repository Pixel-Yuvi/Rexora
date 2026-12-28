'use client';

import React, { useState, useMemo, useRef } from 'react';
import { useWorkspacePosts } from '@/hooks/useWorkspacePosts';
import { useDrawer } from '@/hooks/useDrawer';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast';
import { useAnimeStagger } from '@/lib/motion';
import type { SocialPlatform } from '@/types/channels';
import { CalendarInsightsStrip } from './CalendarInsightsStrip';
import { ChevronLeft, ChevronRight, Plus, Clock, Eye } from 'lucide-react';

const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function formatIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const CalendarPage: React.FC = () => {
  const {
    posts,
    isAuthenticated,
    error: postsError,
    refreshPosts,
    createPost,
    schedulePost,
  } = useWorkspacePosts();
  const { currentWorkspace } = useWorkspace();
  const { openDrawer } = useDrawer();
  const { addToast } = useToast();

  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(() =>
    isAuthenticated
      ? new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      : new Date(2026, 10, 1),
  );
  const [selectedDateStr, setSelectedDateStr] = useState<string>(() =>
    isAuthenticated ? formatIsoDate(new Date()) : '2026-11-14',
  );
  const [draggedPostId, setDraggedPostId] = useState<string | null>(null);

  // Quick Create Modal State
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [isQuickSubmitting, setIsQuickSubmitting] = useState(false);
  const [quickDate, setQuickDate] = useState(() =>
    isAuthenticated ? formatIsoDate(new Date()) : '2026-11-15',
  );
  const [quickTime, setQuickTime] = useState('18:00');
  const [quickCaption, setQuickCaption] = useState('');
  const [quickPlatform, setQuickPlatform] = useState<SocialPlatform>('instagram');
  const pageRef = useRef<HTMLDivElement>(null);

  useAnimeStagger(pageRef, '[data-anime-stagger]', [viewMode]);

  const monthLabel = currentMonthDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  const todayStr = formatIsoDate(new Date());

  // Real dynamic Mon-Sun month matrix (padded to 35 or 42 cells)
  const calendarCells = useMemo(() => {
    const year = currentMonthDate.getFullYear();
    const month = currentMonthDate.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const startOffset = (firstOfMonth.getDay() + 6) % 7; // Mon = 0, Sun = 6
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const totalCells = startOffset + daysInMonth > 35 ? 42 : 35;

    const list: Array<{ day: number; isCurrentMonth: boolean; dateStr: string }> = [];
    for (let idx = 0; idx < totalCells; idx++) {
      const cellDate = new Date(year, month, 1 - startOffset + idx);
      list.push({
        day: cellDate.getDate(),
        isCurrentMonth: cellDate.getMonth() === month && cellDate.getFullYear() === year,
        dateStr: formatIsoDate(cellDate),
      });
    }
    return list;
  }, [currentMonthDate]);

  // Real 7-day Mon-Sun window centered on selectedDateStr for Week View
  const weekDays = useMemo(() => {
    const base = new Date(`${selectedDateStr}T12:00:00`);
    const offset = (base.getDay() + 6) % 7;
    const monday = new Date(base);
    monday.setDate(base.getDate() - offset);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return {
        label: DAYS_OF_WEEK[i]!,
        shortDate: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        dateStr: formatIsoDate(d),
      };
    });
  }, [selectedDateStr]);

  const handleStepPeriod = (delta: number) => {
    setCurrentMonthDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  const handleGoToday = () => {
    const now = new Date();
    setCurrentMonthDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDateStr(formatIsoDate(now));
  };

  const handleDropOnDate = async (targetDateStr: string) => {
    if (!draggedPostId) return;
    const postId = draggedPostId;
    const targetPost = posts.find((p) => p.id === postId);
    const timePart = targetPost?.scheduledAt?.split('T')[1] || '18:00:00Z';
    setDraggedPostId(null);
    try {
      await schedulePost(postId, `${targetDateStr}T${timePart}`);
      addToast({
        type: 'success',
        title: 'Post Rescheduled',
        message: `Moved dispatch to ${targetDateStr}.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Reschedule Failed',
        message: err instanceof Error ? err.message : 'Unable to reschedule post.',
      });
    }
  };

  // Filter posts
  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      if (!p.scheduledAt && p.status !== 'published') return false;
      if (
        platformFilter !== 'all' &&
        !p.targetChannels.some((c) => c.platform === platformFilter)
      ) {
        return false;
      }
      if (statusFilter !== 'all' && p.status !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [posts, platformFilter, statusFilter]);

  const handleCellClick = (dateStr: string) => {
    setQuickDate(dateStr);
    setQuickCaption('');
    setQuickCreateOpen(true);
  };

  const handleQuickCreateSubmit = async () => {
    if (!quickCaption.trim() || quickCaption.trim().length < 5) {
      addToast({
        type: 'error',
        title: 'Caption Required',
        message: 'Enter at least 5 characters for this post.',
      });
      return;
    }
    setIsQuickSubmitting(true);
    try {
      await createPost({
        masterCaption: quickCaption,
        status: 'scheduled',
        scheduledAt: `${quickDate}T${quickTime}:00Z`,
        targetChannels: [
          {
            channelId: `chan_${quickPlatform}_1`,
            platform: quickPlatform,
            handle:
              quickPlatform === 'youtube'
                ? '@SummitHQ'
                : quickPlatform === 'instagram'
                  ? '@summitgear'
                  : 'SummitApparelPage',
          },
        ],
      });
      setQuickCreateOpen(false);
      addToast({
        type: 'success',
        title: 'Scheduled Post Created',
        message: `Post placed on calendar for ${quickDate} at ${quickTime}.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Schedule Failed',
        message: err instanceof Error ? err.message : 'Unable to schedule post in database.',
      });
    } finally {
      setIsQuickSubmitting(false);
    }
  };

  return (
    <div ref={pageRef} className="space-y-6">
      {/* Top Banner & Calendar Controls */}
      {postsError && (
        <div
          role="alert"
          className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-2.5 text-xs font-mono text-danger flex items-center justify-between gap-2"
        >
          <span>{postsError}</span>
          <Button size="sm" variant="outline" onClick={() => void refreshPosts()}>
            Retry
          </Button>
        </div>
      )}
      <div
        data-anime-stagger
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
            Visual Publishing Calendar
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Default Timezone: {currentWorkspace.timezone || 'Asia/Kolkata'} • Real-time dispatch
            schedule
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-surface p-1 rounded-lg border border-border">
            {(['month', 'week', 'day'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-colors ${
                  viewMode === mode
                    ? 'bg-primary text-primary-foreground font-semibold shadow-xs'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {/* Month Stepper */}
          <div className="flex items-center border border-border rounded-lg bg-surface">
            <button
              type="button"
              onClick={() => handleStepPeriod(-1)}
              aria-label="Previous month"
              className="p-1.5 hover:bg-surface-elevated text-muted hover:text-foreground transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleGoToday}
              className="px-3 text-xs font-semibold font-mono text-foreground whitespace-nowrap hover:text-primary transition-colors"
              title="Jump to current month"
            >
              {monthLabel}
            </button>
            <button
              type="button"
              onClick={() => handleStepPeriod(1)}
              aria-label="Next month"
              className="p-1.5 hover:bg-surface-elevated text-muted hover:text-foreground transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <Button
            size="sm"
            onClick={() => {
              setQuickDate('2026-11-15');
              setQuickCreateOpen(true);
            }}
            className="gap-1.5 shadow-sm"
          >
            <Plus className="h-3.5 w-3.5" />
            Schedule Post
          </Button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-surface p-3 rounded-xl border border-border text-xs">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
          <span className="font-semibold text-muted font-mono uppercase text-[11px]">
            Filter by:
          </span>

          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            aria-label="Filter by network"
            className="min-w-0 max-w-full px-2.5 py-1.5 rounded-lg border border-border bg-surface-elevated text-xs font-mono text-foreground"
          >
            <option value="all">All Networks</option>
            <option value="youtube">YouTube</option>
            <option value="instagram">Instagram</option>
            <option value="facebook">Facebook</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="min-w-0 max-w-full px-2.5 py-1.5 rounded-lg border border-border bg-surface-elevated text-xs font-mono text-foreground"
          >
            <option value="all">All Statuses</option>
            <option value="scheduled">Scheduled</option>
            <option value="pending_approval">Pending Review</option>
            <option value="published">Published</option>
          </select>
        </div>

        <div className="flex items-center gap-2 text-muted font-mono text-[11px]">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-primary" /> Scheduled
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-400" /> Pending Review
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400" /> Published
          </span>
        </div>
      </div>

      {/* Collapsible 3x3 Visual Feed Preview & 7x24 IST Queue Heatmap */}
      <CalendarInsightsStrip
        posts={posts}
        onInspectPost={openDrawer}
        onScheduleAtTime={(timeHHMM) => {
          setQuickTime(timeHHMM);
          setQuickDate(selectedDateStr);
          setQuickCaption('');
          setQuickCreateOpen(true);
        }}
      />

      {/* 1. MONTH VIEW */}
      {viewMode === 'month' && (
        <Card className="overflow-hidden border-border bg-surface">
          <CardContent className="p-0">
            {/* Weekday Headers */}
            <div className="grid grid-cols-7 border-b border-border bg-surface-elevated/60 text-center font-mono text-xs font-semibold text-muted py-2.5">
              {DAYS_OF_WEEK.map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            {/* Month Day Grid */}
            <div className="grid grid-cols-7 divide-x divide-y divide-border min-h-[640px]">
              {calendarCells.map((cell) => {
                const cellPosts = filteredPosts.filter((p) => {
                  const pDate = p.scheduledAt || p.createdAt;
                  return pDate && pDate.startsWith(cell.dateStr);
                });

                const isToday = cell.dateStr === todayStr;

                return (
                  <div
                    key={cell.dateStr}
                    onClick={() => {
                      setSelectedDateStr(cell.dateStr);
                      handleCellClick(cell.dateStr);
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropOnDate(cell.dateStr)}
                    className={`p-2 min-h-[120px] transition-colors flex flex-col justify-between group cursor-pointer ${
                      cell.isCurrentMonth
                        ? 'bg-surface/50 hover:bg-surface-elevated/40'
                        : 'bg-surface-elevated/10 text-muted/40 hover:bg-surface-elevated/20'
                    } ${isToday ? 'ring-1 ring-primary/40 bg-primary/5' : ''}`}
                  >
                    {/* Date Number Header */}
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-mono font-semibold px-1.5 py-0.5 rounded ${
                          isToday
                            ? 'bg-primary text-primary-foreground font-bold'
                            : cell.isCurrentMonth
                              ? 'text-foreground'
                              : 'text-muted/50'
                        }`}
                      >
                        {cell.day}
                      </span>
                      <span className="opacity-0 group-hover:opacity-100 text-[10px] text-primary font-mono transition-opacity">
                        + Add
                      </span>
                    </div>

                    {/* Posts inside Cell */}
                    <div className="space-y-1.5 mt-1.5 flex-1 overflow-y-auto no-scrollbar">
                      {cellPosts.map((post) => {
                        const timeStr = post.scheduledAt
                          ? new Date(post.scheduledAt).toLocaleTimeString('en-US', {
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: false,
                            })
                          : '18:00';

                        const isPending = post.status === 'pending_approval';
                        const isPublished = post.status === 'published';

                        return (
                          <div
                            key={post.id}
                            draggable
                            onDragStart={() => setDraggedPostId(post.id)}
                            onDragEnd={() => setDraggedPostId(null)}
                            onClick={(e) => {
                              e.stopPropagation();
                              openDrawer(post.id);
                            }}
                            className={`p-1.5 rounded-lg border text-[11px] font-medium transition-transform shadow-xs group/post hover:scale-[1.02] ${
                              isPending
                                ? 'bg-warning/10 border-warning/40 text-warning'
                                : isPublished
                                  ? 'bg-success/10 border-success/40 text-success'
                                  : 'bg-primary/10 border-primary/40 text-primary'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[10px] font-mono mb-0.5">
                              <span className="font-bold flex items-center gap-1.5">
                                <span
                                  aria-hidden="true"
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    post.targetChannels[0]?.platform === 'youtube'
                                      ? 'bg-channel-youtube'
                                      : post.targetChannels[0]?.platform === 'instagram'
                                        ? 'bg-channel-instagram'
                                        : 'bg-channel-facebook'
                                  }`}
                                />
                                {post.targetChannels[0]?.platform === 'youtube'
                                  ? 'YT'
                                  : post.targetChannels[0]?.platform === 'instagram'
                                    ? 'IG'
                                    : 'FB'}
                              </span>
                              <span className="text-muted">{timeStr}</span>
                            </div>
                            <p className="line-clamp-2 leading-tight text-foreground/90 font-sans">
                              {post.masterCaption}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 2. WEEK VIEW */}
      {viewMode === 'week' && (
        <Card className="border-border bg-surface overflow-hidden">
          <CardContent className="p-0">
            <div className="grid grid-cols-7 border-b border-border bg-surface-elevated/60 text-center font-mono text-xs font-semibold text-muted py-2.5">
              {weekDays.map((wd) => (
                <div key={wd.dateStr}>
                  {wd.label} <span className="text-foreground font-bold">{wd.shortDate}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 divide-x divide-border min-h-[460px]">
              {weekDays.map((wd) => {
                const dayPosts = filteredPosts.filter((p) => {
                  const pDate = p.scheduledAt || p.createdAt;
                  return pDate && pDate.startsWith(wd.dateStr);
                });

                return (
                  <div
                    key={wd.dateStr}
                    onClick={() => handleCellClick(wd.dateStr)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropOnDate(wd.dateStr)}
                    className="p-2 space-y-2 hover:bg-surface-elevated/30 transition-colors cursor-pointer"
                  >
                    <div className="text-right text-xs font-mono text-muted mb-2">
                      {wd.shortDate}
                    </div>
                    {dayPosts.map((p) => (
                      <div
                        key={p.id}
                        draggable
                        onDragStart={() => setDraggedPostId(p.id)}
                        onDragEnd={() => setDraggedPostId(null)}
                        onClick={(e) => {
                          e.stopPropagation();
                          openDrawer(p.id);
                        }}
                        className="p-2 rounded-lg border border-primary/40 bg-surface-elevated hover:border-primary text-xs space-y-1 shadow-xs"
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <Badge variant="outline" className="px-1 py-0">
                            {p.targetChannels[0]?.platform.toUpperCase()}
                          </Badge>
                          <span className="text-primary font-semibold">
                            {p.scheduledAt ? p.scheduledAt.slice(11, 16) : '18:00'}
                          </span>
                        </div>
                        <p className="line-clamp-3 text-muted text-[11px] leading-snug">
                          {p.masterCaption}
                        </p>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 3. DAY VIEW */}
      {viewMode === 'day' && (
        <Card className="border-border bg-surface p-4 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div>
              <h3 className="text-base font-bold text-foreground">
                Detailed Timeline: {selectedDateStr}
              </h3>
              <p className="text-xs text-muted font-mono">
                Showing scheduled dispatches and pending approvals for this date
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {weekDays.slice(0, 5).map((wd) => (
                <button
                  key={wd.dateStr}
                  onClick={() => setSelectedDateStr(wd.dateStr)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono transition-colors ${
                    selectedDateStr === wd.dateStr
                      ? 'bg-primary text-primary-foreground font-bold'
                      : 'bg-surface-elevated text-muted hover:text-foreground'
                  }`}
                >
                  {wd.shortDate}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredPosts
              .filter((p) => {
                const date = p.scheduledAt || p.createdAt;
                return date && date.startsWith(selectedDateStr);
              })
              .map((post) => (
                <div
                  key={post.id}
                  onClick={() => openDrawer(post.id)}
                  className="p-4 rounded-xl border border-border bg-surface-elevated hover:border-primary/60 transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    {post.thumbnailUrl && (
                      <img
                        src={post.thumbnailUrl}
                        alt="thumb"
                        className="w-16 h-16 rounded-lg object-cover border border-border shrink-0"
                      />
                    )}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            post.status === 'published'
                              ? 'success'
                              : post.status === 'scheduled'
                                ? 'info'
                                : 'warning'
                          }
                        >
                          {post.status.toUpperCase()}
                        </Badge>
                        <span className="text-xs font-mono text-muted flex items-center gap-1">
                          <Clock className="w-3 h-3 text-primary" />
                          {post.scheduledAt
                            ? `${post.scheduledAt.slice(11, 16)} UTC`
                            : 'Unscheduled'}
                        </span>
                      </div>
                      <p className="text-xs text-foreground font-medium max-w-xl">
                        {post.masterCaption}
                      </p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="gap-1.5 shrink-0">
                    <Eye className="w-3.5 h-3.5" /> Inspect in Drawer
                  </Button>
                </div>
              ))}
          </div>
        </Card>
      )}

      {/* Quick Create Scheduling Modal */}
      <Modal
        open={quickCreateOpen}
        onClose={() => setQuickCreateOpen(false)}
        title="Schedule Post for Date"
        size="md"
        footer={
          <div className="flex items-center justify-between w-full">
            <Button variant="outline" size="sm" onClick={() => setQuickCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleQuickCreateSubmit}
              disabled={isQuickSubmitting}
              className="gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              {isQuickSubmitting ? 'Scheduling...' : 'Place on Calendar'}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted block mb-1">Target Date</label>
              <Input
                type="date"
                value={quickDate}
                onChange={(e) => setQuickDate(e.target.value)}
                className="text-xs font-mono"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted block mb-1">Dispatch Time</label>
              <Input
                type="time"
                value={quickTime}
                onChange={(e) => setQuickTime(e.target.value)}
                className="text-xs font-mono"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-muted block mb-1">Platform</label>
            <div className="grid grid-cols-3 gap-2">
              {(['instagram', 'youtube', 'facebook'] as SocialPlatform[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setQuickPlatform(p)}
                  className={`py-1.5 rounded-lg border text-xs font-medium capitalize transition-colors ${
                    quickPlatform === p
                      ? 'bg-primary/10 border-primary text-primary font-semibold'
                      : 'bg-surface border-border text-muted hover:text-foreground'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-muted block mb-1">Post Caption</label>
            <Textarea
              placeholder="Enter brief copy or announcement..."
              value={quickCaption}
              onChange={(e) => setQuickCaption(e.target.value)}
              className="min-h-[100px] text-xs"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};
