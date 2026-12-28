'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAnimeStagger } from '@/lib/motion';
import {
  Sparkles,
  ImagePlus,
  Send,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  Hash,
  Wand2,
  Music,
} from 'lucide-react';
import { useToast } from '@/components/ui/toast';
import { useWorkspacePosts } from '@/hooks/useWorkspacePosts';
import { useWorkspaceMedia } from '@/hooks/useWorkspaceMedia';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { DevicePreviewSimulator } from '@/components/composer/DevicePreviewSimulator';
import { StudioAssistantPanel } from '@/components/composer/StudioAssistantPanel';
import { MediaPickerModal } from '@/components/media/MediaPickerModal';
import { ContentRemixerPanel } from './ContentRemixerPanel';
import type { SocialPlatform } from '@/types/channels';
import type { MediaAsset } from '@/mocks';

export const ContentStudioPage: React.FC = () => {
  const { createPost, updatePost, getPostById, isAuthenticated } = useWorkspacePosts();
  const { getMediaById } = useWorkspaceMedia();
  const { currentWorkspace } = useWorkspace();
  const { addToast } = useToast();
  const searchParams = useSearchParams();
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [caption, setCaption] = useState(
    'The new alpine series drops tomorrow at dawn. Engineered for extremes, built for the summit. #alpinelife #outdoorclimbing #rexora',
  );
  const [platformOverrides, setPlatformOverrides] = useState<
    Partial<Record<SocialPlatform, { customCaption?: string }>>
  >({});
  const [editorTab, setEditorTab] = useState<'master' | SocialPlatform>('master');
  const [aiTone, setAiTone] = useState<'launch' | 'executive' | 'punchy' | 'educational'>('launch');
  const [firstComment, setFirstComment] = useState(
    '#climbing #gearporn #mountaineering #hardshell',
  );
  const [selectedPlatforms, setSelectedPlatforms] = useState<SocialPlatform[]>([
    'instagram',
    'youtube',
  ]);
  const [activePreviewPlatform, setActivePreviewPlatform] = useState<SocialPlatform>('instagram');
  const [attachedMedia, setAttachedMedia] = useState<MediaAsset | null>(() =>
    isAuthenticated
      ? null
      : {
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
          thumbnailUrl:
            'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400&auto=format&fit=crop&q=80',
          tags: ['landscape', 'mountain'],
          usedInPostIds: [],
          createdAt: '2026-11-01T09:30:00Z',
        },
  );
  const [scheduleDate, setScheduleDate] = useState(() =>
    isAuthenticated ? new Date().toISOString().slice(0, 10) : '2026-11-15',
  );
  const [scheduleTime, setScheduleTime] = useState('18:00');
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);

  useAnimeStagger(pageRef, '[data-anime-stagger]', []);

  const hydratedPostRef = useRef<string | null>(null);
  const hydratedMediaForPostRef = useRef<string | null>(null);

  // Pick up handoff media generated in Creative Studio (?mediaId=...)
  useEffect(() => {
    const mediaId = searchParams?.get('mediaId');
    if (mediaId) {
      const found = getMediaById(mediaId);
      if (found) {
        setAttachedMedia(found);
      }
    }
  }, [searchParams, getMediaById]);

  // Load existing post (?postId=...) when editing
  useEffect(() => {
    const postId = searchParams?.get('postId');
    if (postId) {
      let cancelled = false;
      getPostById(postId)
        .then((existing) => {
          if (cancelled || !existing) return;
          if (hydratedPostRef.current !== postId) {
            hydratedPostRef.current = postId;
            setEditingPostId(existing.id);
            setCaption(existing.masterCaption);
            if (existing.platformOverrides) {
              setPlatformOverrides(existing.platformOverrides);
            }
            if (existing.targetChannels?.length) {
              const nextPlatforms = existing.targetChannels.map((c) => c.platform);
              setSelectedPlatforms(nextPlatforms);
              setActivePreviewPlatform(nextPlatforms[0]!);
            }
            if (existing.scheduledAt) {
              const d = new Date(existing.scheduledAt);
              if (!Number.isNaN(d.getTime())) {
                setScheduleDate(d.toISOString().slice(0, 10));
                setScheduleTime(d.toISOString().slice(11, 16));
              }
            }
          }
          const existingMediaId = existing.mediaUrls?.[0];
          if (existingMediaId && hydratedMediaForPostRef.current !== postId) {
            const mediaFound = getMediaById(existingMediaId);
            if (mediaFound) {
              hydratedMediaForPostRef.current = postId;
              setAttachedMedia(mediaFound);
            }
          }
        })
        .catch((err) => {
          if (!cancelled) {
            setSaveError(
              err instanceof Error ? err.message : 'Unable to load draft from database.',
            );
          }
        });
      return () => {
        cancelled = true;
      };
    }
  }, [searchParams, getPostById, getMediaById]);

  const togglePlatform = (p: SocialPlatform) => {
    setSelectedPlatforms((prev) => {
      const next = prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p];
      if (next.length > 0 && !next.includes(activePreviewPlatform)) {
        setActivePreviewPlatform(next[0]!);
      }
      if (editorTab !== 'master' && !next.includes(editorTab)) {
        setEditorTab('master');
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

  const getEffectiveCaption = (platform: SocialPlatform): string =>
    platformOverrides[platform]?.customCaption ?? caption;

  const activeEditorText = editorTab === 'master' ? caption : getEffectiveCaption(editorTab);
  const activeLimit =
    editorTab === 'master'
      ? Math.min(...selectedPlatforms.map((p) => limits[p]))
      : limits[editorTab];
  const isOverLimit = activeEditorText.length > activeLimit;

  // Platform capability validation warnings (real-time compliance check)
  const capabilityWarnings: string[] = [];
  if (selectedPlatforms.includes('youtube') && attachedMedia?.fileType !== 'video') {
    capabilityWarnings.push(
      'YouTube requires a video or Shorts upload — attach a video clip before live dispatch.',
    );
  }
  if (selectedPlatforms.includes('instagram') && !attachedMedia) {
    capabilityWarnings.push('Instagram Feed & Reels require at least one image or video asset.');
  }

  const hashtagPresets = [
    '#alpinelife',
    '#summitgear',
    '#outdooradventure',
    '#extremeclimb',
    '#rexora',
  ];

  const setActiveEditorText = (nextVal: string) => {
    if (editorTab === 'master') {
      setCaption(nextVal);
    } else {
      setPlatformOverrides((prev) => ({
        ...prev,
        [editorTab]: { ...prev[editorTab], customCaption: nextVal },
      }));
    }
  };

  const addHashtag = (tag: string) => {
    if (!activeEditorText.includes(tag)) {
      setActiveEditorText(activeEditorText ? `${activeEditorText} ${tag}` : tag);
    }
  };

  const handleAiAssist = (mode: 'hook' | 'adapt_all' | 'tighten') => {
    const firstSentence = caption.split(/[.!?]/)[0]?.trim() || 'Campaign Release';
    const toneLead = {
      launch: 'Now Live:',
      executive: 'Strategic Briefing:',
      punchy: 'Ship faster.',
      educational: 'Field Breakdown:',
    }[aiTone];

    if (mode === 'hook') {
      const hookLine = `${toneLead} ${firstSentence} — engineered for measurable reach.`;
      setActiveEditorText(`${hookLine}\n\n${activeEditorText}`);
      addToast({
        type: 'info',
        title: 'AI Hook Added',
        message: `Applied '${aiTone}' opening hook.`,
      });
      return;
    }

    if (mode === 'tighten') {
      setActiveEditorText(`${toneLead} ${firstSentence}. #rexora #launch`);
      addToast({
        type: 'info',
        title: 'Copy Tightened',
        message: 'Condensed draft into high-velocity punchy copy.',
      });
      return;
    }

    setPlatformOverrides({
      instagram: {
        customCaption: `${toneLead} ${caption}\n\nSave this drop for your next sprint. #reels #rexora`,
      },
      youtube: {
        customCaption: `${toneLead} ${caption}\n\n00:00 Launch Overview\n00:20 Field Performance\n\nSubscribe for weekly dispatches.`,
      },
      facebook: {
        customCaption: `${toneLead} ${caption}\n\nShare your team workflow takeaways below.`,
      },
    });
    addToast({
      type: 'success',
      title: 'Platform Variations Generated',
      message: 'Adapted copy for Instagram, YouTube, and Facebook tabs.',
    });
  };

  const buildPostPayload = (status: 'draft' | 'pending_approval' | 'scheduled') => {
    const overridesWithComments: Partial<
      Record<SocialPlatform, { customCaption?: string; firstComment?: string }>
    > = {};
    for (const p of selectedPlatforms) {
      const existing = platformOverrides[p];
      if (existing?.customCaption || (firstComment.trim() && p === 'instagram')) {
        overridesWithComments[p] = {
          ...(existing || {}),
          ...(p === 'instagram' && firstComment.trim()
            ? { firstComment: firstComment.trim() }
            : {}),
        };
      }
    }
    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const mediaRefs = attachedMedia
      ? [
          isAuthenticated && uuidPattern.test(attachedMedia.id)
            ? attachedMedia.id
            : attachedMedia.url,
        ]
      : [];

    return {
      masterCaption: caption,
      platformOverrides: overridesWithComments,
      mediaUrls:
        isAuthenticated && attachedMedia && !uuidPattern.test(attachedMedia.id) ? [] : mediaRefs,
      thumbnailUrl: attachedMedia ? attachedMedia.thumbnailUrl : undefined,
      status,
      scheduledAt: status === 'draft' ? undefined : `${scheduleDate}T${scheduleTime}:00Z`,
      targetChannels: selectedPlatforms.map((p) => ({
        channelId: `chan_${p}_1`,
        platform: p,
        handle:
          p === 'youtube' ? '@SummitHQ' : p === 'instagram' ? '@summitgear' : 'SummitApparelPage',
      })),
    };
  };

  const persistStudioPost = async (status: 'draft' | 'pending_approval' | 'scheduled') => {
    setSaveError(null);
    if (!caption.trim() || caption.trim().length < 5) {
      const msg = 'Enter at least 5 characters of post copy before saving.';
      setSaveError(msg);
      addToast({ type: 'error', title: 'Caption Required', message: msg });
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = buildPostPayload(status);
      const saved = editingPostId
        ? await updatePost(editingPostId, payload)
        : await createPost(payload);
      setEditingPostId(saved.id);
      const actualStatus = saved.status || status;
      addToast({
        type: 'success',
        title:
          actualStatus === 'draft'
            ? editingPostId
              ? 'Draft Updated'
              : 'Draft Saved'
            : actualStatus === 'pending_approval'
              ? 'Submitted for Approval'
              : 'Post Scheduled',
        message: isAuthenticated
          ? `Saved to PostgreSQL (${saved.id.slice(0, 8)}…) as ${actualStatus.toUpperCase()}.`
          : status === 'draft'
            ? 'Post and platform variations saved to Drafts.'
            : status === 'pending_approval'
              ? 'Post dispatched to Approvals Gateway with platform overrides.'
              : `Scheduled for ${scheduleDate} at ${scheduleTime} (${currentWorkspace.timezone || 'Asia/Kolkata'}).`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Database save failed.';
      setSaveError(msg);
      addToast({ type: 'error', title: 'Save Failed', message: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveDraft = () => {
    void persistStudioPost('draft');
  };

  const handleSubmitForReview = () => {
    void persistStudioPost('pending_approval');
  };

  const handleSchedulePost = () => {
    void persistStudioPost('scheduled');
  };

  return (
    <div ref={pageRef} className="space-y-6">
      {/* Top Header */}
      <div
        data-anime-stagger
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
            Content Studio & Composer
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Multi-network publisher • Timezone: {currentWorkspace.timezone || 'Asia/Kolkata'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleSaveDraft} disabled={isSubmitting}>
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
            {isSubmitting ? 'Saving...' : 'Schedule Post'}
          </Button>
        </div>
      </div>

      {saveError && (
        <div
          role="alert"
          className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-2.5 text-xs font-mono text-danger flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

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
                  {
                    id: 'instagram' as SocialPlatform,
                    label: 'Instagram @summitgear',
                    badge: 'Reels & Feed',
                  },
                  {
                    id: 'youtube' as SocialPlatform,
                    label: 'YouTube @SummitHQ',
                    badge: 'Shorts & Video',
                  },
                  {
                    id: 'facebook' as SocialPlatform,
                    label: 'Facebook SummitApparel',
                    badge: 'Page Feed',
                  },
                ].map((item) => {
                  const isSelected = selectedPlatforms.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => togglePlatform(item.id)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${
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

          {/* Master & Per-Platform Override Composer */}
          <Card>
            <CardHeader className="pb-2 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-sm font-semibold">
                    {editorTab === 'master'
                      ? 'Master Caption'
                      : `${editorTab.toUpperCase()} Custom Variation`}
                  </CardTitle>
                  <CardDescription>
                    {editorTab === 'master'
                      ? 'Universal draft inherited by channels unless overridden'
                      : `Channel-specific override (${limits[editorTab].toLocaleString()} char limit)`}
                  </CardDescription>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <select
                    value={aiTone}
                    onChange={(e) => setAiTone(e.target.value as typeof aiTone)}
                    aria-label="AI tone"
                    className="px-2 py-1 rounded-lg border border-border bg-surface-elevated text-[11px] font-mono text-foreground"
                  >
                    <option value="launch">Tone: Launch</option>
                    <option value="executive">Tone: Executive</option>
                    <option value="punchy">Tone: Punchy</option>
                    <option value="educational">Tone: Educational</option>
                  </select>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleAiAssist('hook')}
                    className="text-xs text-primary gap-1 hover:bg-primary/10"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    AI Hook
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleAiAssist('adapt_all')}
                    className="text-xs gap-1"
                  >
                    <Wand2 className="h-3.5 w-3.5 text-primary" />
                    Adapt All Channels
                  </Button>
                </div>
              </div>

              {/* Mixpost-inspired Master + Per-Platform Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setEditorTab('master')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                    editorTab === 'master'
                      ? 'bg-primary text-primary-foreground font-semibold'
                      : 'bg-surface-elevated text-muted hover:text-foreground'
                  }`}
                >
                  Master Draft
                </button>
                {selectedPlatforms.map((p) => {
                  const hasCustom = Boolean(platformOverrides[p]?.customCaption);
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        setEditorTab(p);
                        setActivePreviewPlatform(p);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors flex items-center gap-1.5 ${
                        editorTab === p
                          ? 'bg-primary text-primary-foreground font-semibold'
                          : 'bg-surface-elevated text-muted hover:text-foreground'
                      }`}
                    >
                      <span>{p}</span>
                      {hasCustom && (
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-emerald-400"
                          title="Custom variation active"
                        />
                      )}
                    </button>
                  );
                })}
                {editorTab !== 'master' && platformOverrides[editorTab]?.customCaption && (
                  <button
                    type="button"
                    onClick={() =>
                      setPlatformOverrides((prev) => {
                        const copy = { ...prev };
                        delete copy[editorTab];
                        return copy;
                      })
                    }
                    className="ml-auto text-[11px] font-mono text-muted hover:text-danger"
                  >
                    Reset to Master
                  </button>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-3">
              <Textarea
                placeholder="Compose captivating caption, announcement, or question..."
                value={activeEditorText}
                onChange={(e) => setActiveEditorText(e.target.value)}
                className="min-h-[140px] text-sm leading-relaxed"
              />

              {/* Capability Compliance Warnings */}
              {capabilityWarnings.length > 0 && (
                <div className="p-2.5 rounded-lg border border-warning/40 bg-warning/10 text-warning text-xs space-y-1">
                  {capabilityWarnings.map((warn) => (
                    <div key={warn} className="flex items-start gap-2">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{warn}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Character Limit and Counter */}
              <div className="flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-2">
                  <span className={isOverLimit ? 'text-danger font-bold' : 'text-muted'}>
                    {activeEditorText.length} / {activeLimit.toLocaleString()} characters
                  </span>
                  {isOverLimit && (
                    <span className="text-danger flex items-center gap-1 font-sans text-[11px]">
                      <AlertCircle className="w-3.5 h-3.5" /> Exceeds limit
                    </span>
                  )}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleAiAssist('tighten')}
                  className="h-6 px-2 text-[11px] text-muted hover:text-primary"
                >
                  Tighten Copy
                </Button>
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

              {/* Assistant-UI Inspired Interactive Drafting Thread */}
              <StudioAssistantPanel
                activeTone={aiTone}
                currentCaption={activeEditorText}
                onApplyCaption={(nextText) => {
                  setActiveEditorText(nextText);
                  addToast({
                    type: 'success',
                    title: 'Draft Applied',
                    message: 'Updated editor copy from Studio Assistant.',
                  });
                }}
                onAdaptAll={() => handleAiAssist('adapt_all')}
              />
            </CardContent>
          </Card>

          {/* Deterministic Client-Side Multi-Platform Remixer & Hashtag Vault */}
          <ContentRemixerPanel
            currentCaption={activeEditorText}
            selectedPlatforms={selectedPlatforms}
            onApplyCaption={(nextText) => {
              setActiveEditorText(nextText);
              addToast({
                type: 'success',
                title: 'Remixed Copy Applied',
                message: 'Updated editor copy from Content Remixer.',
              });
            }}
            onApplyPlatformOverride={(platform, nextText) => {
              setPlatformOverrides((prev) => ({
                ...prev,
                [platform]: { ...prev[platform], customCaption: nextText },
              }));
              setEditorTab(platform);
              setActivePreviewPlatform(platform);
              addToast({
                type: 'success',
                title: `${platform.toUpperCase()} Override Updated`,
                message: `Applied remixed copy to the ${platform} variation tab.`,
              });
            }}
          />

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
                    {attachedMedia.fileType === 'audio' ? (
                      <div className="w-16 h-16 rounded-lg border border-primary/30 bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <Music className="w-6 h-6" />
                      </div>
                    ) : attachedMedia.fileType === 'video' &&
                      (attachedMedia.thumbnailUrl === attachedMedia.url ||
                        attachedMedia.url.startsWith('blob:')) ? (
                      <video
                        src={attachedMedia.url}
                        muted
                        playsInline
                        preload="metadata"
                        className="w-16 h-16 rounded-lg object-cover border border-border shrink-0 bg-black"
                      />
                    ) : (
                      <img
                        src={attachedMedia.thumbnailUrl}
                        alt={attachedMedia.title}
                        className="w-16 h-16 rounded-lg object-cover border border-border shrink-0"
                      />
                    )}
                    <div>
                      <h4 className="text-xs font-semibold text-foreground truncate max-w-xs">
                        {attachedMedia.title}
                      </h4>
                      <p className="text-[11px] font-mono text-muted">
                        {attachedMedia.aspectRatio} •{' '}
                        {(attachedMedia.sizeBytes / 1000000).toFixed(1)} MB
                      </p>
                      <Badge variant="outline" className="mt-1 text-[10px] font-mono">
                        {attachedMedia.fileType.toUpperCase()}
                      </Badge>
                      {attachedMedia.fileType === 'audio' && (
                        <audio
                          src={attachedMedia.url}
                          controls
                          preload="metadata"
                          className="mt-2 h-8 max-w-[240px]"
                        />
                      )}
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
                  <p className="text-[11px] text-muted">
                    Click to select 4K photography or reels from Media Vault
                  </p>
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

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-surface-elevated border border-border text-xs">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                    <span className="text-muted">Best-time competitor slots:</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: '09:00 Peak', val: '09:00' },
                      { label: '18:00 Reels Rush', val: '18:00' },
                      { label: '20:30 Shorts Prime', val: '20:30' },
                    ].map((slot) => (
                      <button
                        key={slot.val}
                        type="button"
                        onClick={() => setScheduleTime(slot.val)}
                        className={`px-2 py-0.5 rounded font-mono text-[10px] border transition-colors ${
                          scheduleTime === slot.val
                            ? 'bg-primary text-background border-primary font-semibold'
                            : 'bg-surface border-border text-muted hover:text-foreground'
                        }`}
                      >
                        {slot.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* One-click Viral Hashtag Vault (Buffer/Later feature) */}
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="text-muted font-mono flex items-center gap-1 mr-1">
                    <Hash className="w-3 h-3 text-primary" />
                    Hashtag Packs:
                  </span>
                  {[
                    { name: 'Creator Shorts', tags: '#shorts #creator #aitools #viralclips' },
                    { name: 'Podcast Hook', tags: '#podcastclips #founders #growth #mindset' },
                    { name: 'SaaS Launch', tags: '#saas #productlaunch #buildinpublic #tech' },
                  ].map((pack) => (
                    <button
                      key={pack.name}
                      type="button"
                      onClick={() =>
                        setCaption((prev) =>
                          prev.includes(pack.tags) ? prev : `${prev.trim()} ${pack.tags}`,
                        )
                      }
                      className="px-2 py-0.5 rounded-md border border-border bg-surface-elevated text-muted hover:text-foreground text-[10px] font-mono"
                    >
                      + {pack.name}
                    </button>
                  ))}
                </div>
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
                className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${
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
            caption={getEffectiveCaption(activePreviewPlatform)}
            mediaUrls={attachedMedia ? [attachedMedia.url] : []}
            mediaType={attachedMedia?.fileType}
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
