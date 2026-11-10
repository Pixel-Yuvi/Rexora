import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles, ImagePlus, Send, Clock, CheckCircle2, AlertCircle, X, Hash } from 'lucide-react';
import { useToast } from '@/components/ui/toast';
import { useDemoStore } from '@/store/demo-store';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { DevicePreviewSimulator } from '@/components/composer/DevicePreviewSimulator';
import { MediaPickerModal } from '@/components/media/MediaPickerModal';
import type { SocialPlatform } from '@/types/channels';
import type { MediaAsset } from '@/mocks';

export const ContentStudioPage: React.FC = () => {
  const { createPost } = useDemoStore();
  const { currentWorkspace } = useWorkspace();
  const { addToast } = useToast();

  const [caption, setCaption] = useState(
    'The new alpine series drops tomorrow at dawn. Engineered for extremes, built for the summit. #alpinelife #outdoorclimbing #rexora'
  );
  const [firstComment, setFirstComment] = useState('#climbing #gearporn #mountaineering #hardshell');
  const [selectedPlatforms, setSelectedPlatforms] = useState<SocialPlatform[]>(['instagram', 'youtube']);
  const [activePreviewPlatform, setActivePreviewPlatform] = useState<SocialPlatform>('instagram');
  const [attachedMedia, setAttachedMedia] = useState<MediaAsset | null>({
    id: 'media_01',
    workspaceId: 'ws_summit',
    title: 'Alpine Peak Sunrise 4K',
    filename: 'alpine-peak-sunrise.jpg',
    fileType: 'image',
    mimeType: 'image/jpeg',
    sizeBytes: 3450000,
    width: 3840,
    height: 2160,
    aspectRatio: '16:9',
    url: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1600&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400&auto=format&fit=crop&q=80',
    tags: ['landscape', 'mountain'],
    usedInPostIds: [],
    createdAt: '2026-11-01T09:30:00Z',
  });
  const [scheduleDate, setScheduleDate] = useState('2026-11-15');
  const [scheduleTime, setScheduleTime] = useState('18:00');
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const togglePlatform = (p: SocialPlatform) => {
    setSelectedPlatforms((prev) => {
      const next = prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p];
      if (next.length > 0 && !next.includes(activePreviewPlatform)) {
        setActivePreviewPlatform(next[0]!);
      }
      return next.length === 0 ? [p] : next;
    });
  };

  // Platform character limits
  const limits: Record<SocialPlatform, number> = {
    instagram: 2200,
    youtube: 5000,
    facebook: 63206,
  };

  const activeLimit = Math.min(...selectedPlatforms.map((p) => limits[p]));
  const isOverLimit = caption.length > activeLimit;

  const hashtagPresets = ['#alpinelife', '#summitgear', '#outdooradventure', '#extremeclimb', '#rexora'];

  const addHashtag = (tag: string) => {
    if (!caption.includes(tag)) {
      setCaption((prev) => (prev ? `${prev} ${tag}` : tag));
    }
  };

  const handleAiHook = () => {
    const hooks = [
      '\n\n🔥 Pro tip: High-altitude breathability separates summit gear from standard layers. Tap the bio for our lab tests.',
      '\n\n⛰️ Question for the community: What is your #1 summit goal for 2027? Drop your dream coordinates below 👇',
      '\n\n⚡ Engineered with ripstop micro-mesh and sealed storm zips. Ready for zero-visibility ascents.',
    ];
    const picked = hooks[Math.floor(Math.random() * hooks.length)];
    setCaption((prev) => prev + picked);
    addToast({
      type: 'info',
      title: 'AI Hook Added',
      message: 'Generated dynamic engagement hook based on alpine campaign tone.',
    });
  };

  const handleSaveDraft = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      createPost({
        masterCaption: caption,
        mediaUrls: attachedMedia ? [attachedMedia.url] : [],
        thumbnailUrl: attachedMedia ? attachedMedia.thumbnailUrl : undefined,
        status: 'draft',
        targetChannels: selectedPlatforms.map((p) => ({
          channelId: `chan_${p}_1`,
          platform: p,
          handle: p === 'youtube' ? '@SummitHQ' : p === 'instagram' ? '@summitgear' : 'SummitApparelPage',
        })),
      });
      setIsSubmitting(false);
      addToast({
        type: 'success',
        title: 'Draft Saved',
        message: 'Post successfully saved to Drafts and synchronized with your workspace.',
      });
    }, 400);
  };

  const handleSubmitForReview = () => {
    if (!caption.trim()) {
      addToast({ type: 'error', title: 'Caption Required', message: 'Please enter post copy before submitting.' });
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      createPost({
        masterCaption: caption,
        mediaUrls: attachedMedia ? [attachedMedia.url] : [],
        thumbnailUrl: attachedMedia ? attachedMedia.thumbnailUrl : undefined,
        status: 'pending_approval',
        scheduledAt: `${scheduleDate}T${scheduleTime}:00Z`,
        targetChannels: selectedPlatforms.map((p) => ({
          channelId: `chan_${p}_1`,
          platform: p,
          handle: p === 'youtube' ? '@SummitHQ' : p === 'instagram' ? '@summitgear' : 'SummitApparelPage',
        })),
      });
      setIsSubmitting(false);
      addToast({
        type: 'success',
        title: 'Submitted for Approval',
        message: 'Post dispatched to Approvals Gateway. Reviewers have been notified.',
      });
    }, 400);
  };

  const handleSchedulePost = () => {
    if (!caption.trim()) {
      addToast({ type: 'error', title: 'Caption Required', message: 'Please enter post copy before scheduling.' });
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      createPost({
        masterCaption: caption,
        mediaUrls: attachedMedia ? [attachedMedia.url] : [],
        thumbnailUrl: attachedMedia ? attachedMedia.thumbnailUrl : undefined,
        status: 'scheduled',
        scheduledAt: `${scheduleDate}T${scheduleTime}:00Z`,
        targetChannels: selectedPlatforms.map((p) => ({
          channelId: `chan_${p}_1`,
          platform: p,
          handle: p === 'youtube' ? '@SummitHQ' : p === 'instagram' ? '@summitgear' : 'SummitApparelPage',
        })),
      });
      setIsSubmitting(false);
      addToast({
        type: 'success',
        title: 'Post Scheduled',
        message: `Scheduled for ${scheduleDate} at ${scheduleTime} (${currentWorkspace.timezone || 'Asia/Kolkata'}).`,
      });
    }, 400);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
            Content Studio & Composer
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Multi-network publisher • Timezone: {currentWorkspace.timezone || 'Asia/Kolkata'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSaveDraft}
            disabled={isSubmitting}
          >
            Save Draft
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleSubmitForReview}
            disabled={isSubmitting}
            className="gap-1.5"
          >
            <Send className="h-3.5 w-3.5" />
            Submit for Review
          </Button>
          <Button
            size="sm"
            onClick={handleSchedulePost}
            disabled={isSubmitting}
            className="gap-1.5 shadow-sm"
          >
            <Clock className="h-3.5 w-3.5" />
            Schedule Post
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* COMPOSER FORM (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Channel selector */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center justify-between">
                <span>Target Social Networks</span>
                <span className="text-xs text-muted font-mono">
                  {selectedPlatforms.length} of 3 connected
                </span>
              </CardTitle>
              <CardDescription>
                Select which connected accounts will receive this publication
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2.5">
                {[
                  { id: 'instagram' as SocialPlatform, label: 'Instagram @summitgear', badge: 'Reels & Feed' },
                  { id: 'youtube' as SocialPlatform, label: 'YouTube @SummitHQ', badge: 'Shorts & Video' },
                  { id: 'facebook' as SocialPlatform, label: 'Facebook SummitApparel', badge: 'Page Feed' },
                ].map((item) => {
                  const isSelected = selectedPlatforms.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => togglePlatform(item.id)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium transition-all ${
                        isSelected
                          ? 'bg-primary/10 border-primary text-primary font-semibold shadow-xs'
                          : 'bg-surface border-border text-muted hover:text-foreground'
                      }`}
                    >
                      <div
                        className={`w-2 h-2 rounded-full ${
                          isSelected ? 'bg-primary shadow-xs shadow-primary' : 'bg-muted/40'
                        }`}
                      />
                      <span>{item.label}</span>
                      <span className="text-[10px] text-muted font-mono">({item.badge})</span>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Master Caption Textarea */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-sm font-semibold">Master Caption</CardTitle>
                <CardDescription>Universal text adapted to each network</CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleAiHook}
                className="text-xs text-primary gap-1.5 hover:bg-primary/10"
              >
                <Sparkles className="h-3.5 w-3.5" />
                AI Hook Suggestions
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                placeholder="Compose captivating caption, announcement, or question..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="min-h-[140px] text-sm leading-relaxed"
              />

              {/* Character Limit and Counter */}
              <div className="flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-2">
                  <span className={isOverLimit ? 'text-danger font-bold' : 'text-muted'}>
                    {caption.length} / {activeLimit.toLocaleString()} characters
                  </span>
                  {isOverLimit && (
                    <span className="text-danger flex items-center gap-1 font-sans text-[11px]">
                      <AlertCircle className="w-3.5 h-3.5" /> Exceeds {selectedPlatforms[0]} limit
                    </span>
                  )}
                </div>
                <span className="text-muted text-[11px]">Markdown & Hashtags supported</span>
              </div>

              {/* Hashtag Quick Chips */}
              <div className="pt-2 border-t border-border">
                <div className="flex items-center gap-1.5 text-xs text-muted mb-1.5 font-medium">
                  <Hash className="w-3 h-3 text-primary" />
                  <span>Popular Campaign Hashtags:</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {hashtagPresets.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => addHashtag(tag)}
                      className="px-2 py-0.5 rounded-md bg-surface-elevated hover:bg-primary/10 hover:text-primary border border-border text-[11px] font-mono text-muted transition-colors"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Media Attachment Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-sm font-semibold">Attached Visual Asset</CardTitle>
                <CardDescription>Single image, vertical reel, or 16:9 video</CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsMediaPickerOpen(true)}
                className="gap-1.5 text-xs"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                {attachedMedia ? 'Change Asset' : 'Select from Vault'}
              </Button>
            </CardHeader>
            <CardContent>
              {attachedMedia ? (
                <div className="relative rounded-xl border border-border p-3 bg-surface-elevated flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={attachedMedia.thumbnailUrl}
                      alt={attachedMedia.title}
                      className="w-16 h-16 rounded-lg object-cover border border-border shrink-0"
                    />
                    <div>
                      <h4 className="text-xs font-semibold text-foreground truncate max-w-xs">
                        {attachedMedia.title}
                      </h4>
                      <p className="text-[11px] font-mono text-muted">
                        {attachedMedia.aspectRatio} • {(attachedMedia.sizeBytes / 1000000).toFixed(1)} MB
                      </p>
                      <Badge variant="outline" className="mt-1 text-[10px] font-mono">
                        {attachedMedia.fileType.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setAttachedMedia(null)}
                    className="text-muted hover:text-danger p-1"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div
                  onClick={() => setIsMediaPickerOpen(true)}
                  className="p-6 rounded-xl border border-dashed border-border hover:border-primary/60 cursor-pointer text-center bg-surface hover:bg-surface-elevated transition-colors"
                >
                  <ImagePlus className="w-8 h-8 text-muted mx-auto mb-2" />
                  <p className="text-xs font-semibold text-foreground">No asset attached</p>
                  <p className="text-[11px] text-muted">Click to select 4K photography or reels from Media Vault</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Scheduling Configuration */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                <span>Publishing Schedule</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted block mb-1">Target Date</label>
                  <input
                    type="date"
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-surface text-foreground text-xs font-mono focus:outline-hidden focus:border-primary"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted block mb-1">
                    Dispatch Time ({currentWorkspace.timezone || 'Asia/Kolkata'})
                  </label>
                  <input
                    type="time"
                    value={scheduleTime}
                    onChange={(e) => setScheduleTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-surface text-foreground text-xs font-mono focus:outline-hidden focus:border-primary"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-elevated border border-border text-xs">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-muted">Optimal engagement window recommended for your followers:</span>
                </div>
                <span className="font-mono font-semibold text-primary">18:00 – 19:30</span>
              </div>
            </CardContent>
          </Card>

          {/* First Comment (Instagram) */}
          {selectedPlatforms.includes('instagram') && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Instagram First Comment</CardTitle>
                <CardDescription>Auto-post hashtags immediately upon publication</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="#hashtag1 #hashtag2..."
                  value={firstComment}
                  onChange={(e) => setFirstComment(e.target.value)}
                  className="min-h-[70px] text-xs font-mono"
                />
              </CardContent>
            </Card>
          )}
        </div>

        {/* LIVE DEVICE SIMULATOR (5 cols) */}
        <div className="lg:col-span-5 flex flex-col items-center sticky top-20">
          {/* Simulator Platform Selector Tabs */}
          <div className="flex items-center gap-1.5 mb-2 bg-surface p-1 rounded-xl border border-border shadow-xs">
            {selectedPlatforms.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setActivePreviewPlatform(p)}
                className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-all ${
                  activePreviewPlatform === p
                    ? 'bg-primary text-primary-foreground font-semibold shadow-xs'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                {p} Preview
              </button>
            ))}
          </div>

          <DevicePreviewSimulator
            platform={activePreviewPlatform}
            caption={caption}
            mediaUrls={attachedMedia ? [attachedMedia.url] : []}
            accountHandle={
              activePreviewPlatform === 'youtube'
                ? '@SummitHQ'
                : activePreviewPlatform === 'instagram'
                ? '@summitgear'
                : 'SummitApparelPage'
            }
            accountName={
              activePreviewPlatform === 'facebook' ? 'Summit Official Facebook' : 'Summit Agency'
            }
          />
        </div>
      </div>

      {/* Media Picker Modal */}
      <MediaPickerModal
        open={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelectMedia={(asset) => setAttachedMedia(asset)}
        selectedUrl={attachedMedia?.url}
      />
    </div>
  );
};
