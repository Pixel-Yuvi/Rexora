'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/app/providers/AuthProvider';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { useDemoStore } from '@/store/demo-store';
import { httpPostService } from '@/adapters/http-api-adapter';
import { useDrawer } from '@/hooks/useDrawer';
import type { Post } from '@/types/posts';
import { useAnimeStagger } from '@/lib/motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { StatusIndicator } from '@/components/ui/status-indicator';
import { Modal } from '@/components/ui/modal';
import { Textarea } from '@/components/ui/textarea';
import { EmptyState } from '@/components/ui/empty-state';
import { useToast } from '@/components/ui/toast';
import { CheckCircle2, XCircle, Eye, Send } from 'lucide-react';

export const ApprovalsPage: React.FC = () => {
  const { posts: demoPosts, approvePost, rejectPost } = useDemoStore();
  const { authMode, isOwnerOrAdmin, hasCapability } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const { openDrawer } = useDrawer();
  const { addToast } = useToast();

  const isAuthenticated = authMode === 'authenticated';
  const canApprove = !isAuthenticated || isOwnerOrAdmin || hasCapability('approve_content');
  const [livePosts, setLivePosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [commentsMap, setCommentsMap] = useState<Record<string, string>>({});
  const pageRef = useRef<HTMLDivElement>(null);

  const loadPosts = useCallback(async () => {
    if (!isAuthenticated || !currentWorkspace?.id) return;
    setIsLoading(true);
    setError(null);
    try {
      const items = await httpPostService.listPosts(currentWorkspace.id);
      setLivePosts(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load workspace approval queue.');
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, currentWorkspace?.id]);

  useEffect(() => {
    if (isAuthenticated) {
      loadPosts();
    } else {
      setLivePosts([]);
      setError(null);
      setIsLoading(false);
    }
  }, [isAuthenticated, loadPosts]);

  useAnimeStagger(pageRef, '[data-anime-stagger]', [activeTab]);

  const posts = isAuthenticated ? livePosts : demoPosts;
  const pendingPosts = posts.filter((p) => p.status === 'pending_approval');
  const approvedPosts = posts.filter((p) => p.status === 'approved' || p.status === 'scheduled');
  const rejectedPosts = posts.filter(
    (p) => p.status === 'rejected' || (p.status === 'draft' && Boolean(p.failureReason)),
  );

  const displayedPosts =
    activeTab === 'pending'
      ? pendingPosts
      : activeTab === 'approved'
        ? approvedPosts
        : rejectedPosts;

  const handleApprove = async (id: string) => {
    if (!isAuthenticated) {
      approvePost(id);
      addToast({
        type: 'success',
        title: 'Post Approved',
        message: `Post #${id} has been approved and moved into the automated publishing pipeline.`,
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await httpPostService.approvePost(id, currentWorkspace.id);
      await loadPosts();
      addToast({
        type: 'success',
        title: 'Post Approved',
        message: `Post #${id} has been approved and moved into the automated publishing pipeline.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Approval Failed',
        message: err instanceof Error ? err.message : 'Unable to approve post.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenReject = (id: string) => {
    setSelectedPostId(id);
    setRejectReason('');
    setRejectModalOpen(true);
  };

  const handleConfirmReject = async () => {
    if (!selectedPostId) return;
    const reasonText = rejectReason || 'Revisions requested by lead editor.';
    if (!isAuthenticated) {
      rejectPost(selectedPostId, reasonText);
      setRejectModalOpen(false);
      addToast({
        type: 'info',
        title: 'Changes Requested',
        message: `Post #${selectedPostId} was returned to the author with your revision notes.`,
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await httpPostService.rejectPost(selectedPostId, reasonText, currentWorkspace.id);
      setRejectModalOpen(false);
      await loadPosts();
      addToast({
        type: 'info',
        title: 'Changes Requested',
        message: `Post #${selectedPostId} was returned to the author with your revision notes.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Rejection Failed',
        message: err instanceof Error ? err.message : 'Unable to request revisions on post.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCommentChange = (id: string, text: string) => {
    setCommentsMap((prev) => ({ ...prev, [id]: text }));
  };

  return (
    <div ref={pageRef} className="space-y-6">
      {/* Top Banner */}
      <div
        data-anime-stagger
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
            Client & Multi-Person Approvals Gateway
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Role-gated review checkpoint for multi-account publishing ({pendingPosts.length} pending
            review)
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-1">
        {[
          {
            id: 'pending' as const,
            label: 'Pending Review',
            count: pendingPosts.length,
            color: 'text-amber-400 bg-amber-500/10',
          },
          {
            id: 'approved' as const,
            label: 'Approved Queue',
            count: approvedPosts.length,
            color: 'text-emerald-400 bg-emerald-500/10',
          },
          {
            id: 'rejected' as const,
            label: 'Needs Revision',
            count: rejectedPosts.length,
            color: 'text-muted bg-surface-elevated',
          },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors flex items-center gap-2 ${
              activeTab === tab.id
                ? 'bg-primary/10 border border-primary text-primary font-semibold shadow-xs'
                : 'bg-surface border border-transparent text-muted hover:text-foreground'
            }`}
          >
            <span>{tab.label}</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${tab.color}`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 rounded-xl border border-danger/40 bg-danger/10 text-xs text-danger flex items-center justify-between gap-2"
        >
          <span>{error}</span>
          <Button size="sm" variant="outline" onClick={loadPosts} className="text-xs">
            Retry
          </Button>
        </div>
      )}

      {/* Posts List */}
      {isLoading && posts.length === 0 ? (
        <div className="py-12 text-center text-xs font-mono text-muted">
          Loading approval queue...
        </div>
      ) : displayedPosts.length === 0 ? (
        <EmptyState
          title={activeTab === 'pending' ? 'All approvals cleared' : 'No posts in this queue'}
          description={
            activeTab === 'pending'
              ? 'Great job! There are no publications waiting for editorial sign-off right now.'
              : 'Posts will appear here once reviewed or rejected.'
          }
        />
      ) : (
        <div className="space-y-4">
          {displayedPosts.map((post) => (
            <Card
              key={post.id}
              className="border-border bg-surface overflow-hidden hover:border-primary/60 transition-colors"
            >
              <CardContent className="p-5 space-y-4">
                {/* Header: Author + Channels + Date */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border/60">
                  <div className="flex items-center gap-3">
                    <img
                      src={
                        post.authorAvatar ||
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'
                      }
                      alt={post.authorName}
                      className="w-9 h-9 rounded-full object-cover border border-border"
                    />
                    <div>
                      <div className="text-xs font-semibold text-foreground flex items-center gap-2">
                        <span>{post.authorName}</span>
                        <span className="text-muted font-normal">• submitted for approval</span>
                      </div>
                      <div className="text-[10px] font-mono text-muted">
                        Post ID: {post.id} • Created {new Date(post.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      {(post.targetChannels || []).map((c) => (
                        <Badge
                          key={c.channelId}
                          variant="outline"
                          className="text-[10px] font-mono px-2 py-0.5"
                        >
                          {c.platform.toUpperCase()} ({c.handle})
                        </Badge>
                      ))}
                    </div>

                    <div className="pl-2 border-l border-border">
                      <StatusIndicator
                        status={
                          post.status === 'pending_approval'
                            ? 'pending_approval'
                            : post.status === 'approved' || post.status === 'scheduled'
                              ? 'scheduled'
                              : 'draft'
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* Body: Caption + Compact Preview */}
                <div className="flex flex-col md:flex-row gap-4 items-stretch justify-between">
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                    <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap font-sans">
                      {post.masterCaption}
                    </p>

                    {post.failureReason && (
                      <div className="p-3 rounded-lg border border-warning/40 bg-warning/10 text-xs text-foreground">
                        <span className="font-semibold text-warning">Reviewer Feedback: </span>
                        {post.failureReason}
                      </div>
                    )}

                    {/* Inline Comment Input (Demo Sandbox local note) */}
                    {!isAuthenticated && activeTab === 'pending' && (
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          placeholder="Add editorial review note or request edits..."
                          value={commentsMap[post.id] || ''}
                          onChange={(e) => handleCommentChange(post.id, e.target.value)}
                          className="flex-1 h-9 px-3 rounded-lg border border-border bg-surface-elevated text-base md:text-xs text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            addToast({
                              type: 'info',
                              title: 'Note Recorded',
                              message: 'Review note attached to submission thread.',
                            });
                          }}
                          className="gap-1.5 text-xs shrink-0 h-9"
                        >
                          <Send className="w-3 h-3 text-primary" /> Note
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Compact Media Thumbnail */}
                  <div className="md:w-56 shrink-0">
                    {post.thumbnailUrl ? (
                      <div
                        onClick={() => openDrawer(post.id)}
                        className="rounded-lg overflow-hidden border border-border bg-surface-elevated aspect-video md:aspect-[4/3] relative group/media cursor-pointer"
                      >
                        <img
                          src={post.thumbnailUrl}
                          alt="Asset"
                          className="w-full h-full object-cover group-hover/media:scale-105 transition-transform"
                        />
                        <div className="absolute inset-0 bg-background/60 opacity-0 group-hover/media:opacity-100 transition-opacity flex items-center justify-center text-foreground text-xs font-mono gap-1">
                          <Eye className="w-3.5 h-3.5" /> Inspect
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-lg border border-dashed border-border p-4 text-center text-muted text-xs font-mono bg-surface-elevated h-full flex items-center justify-center">
                        Text-Only Post
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-border/60">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openDrawer(post.id)}
                    className="text-xs gap-1.5 text-muted hover:text-foreground"
                  >
                    <Eye className="w-3.5 h-3.5" /> Inspect Post
                  </Button>

                  {activeTab === 'pending' && canApprove && (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={isSubmitting}
                        onClick={() => handleOpenReject(post.id)}
                        className="text-danger hover:bg-danger/10 border-danger/30 text-xs gap-1.5"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Request Changes
                      </Button>
                      <Button
                        size="sm"
                        disabled={isSubmitting}
                        onClick={() => handleApprove(post.id)}
                        className="gap-1.5 text-xs"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve &amp; Queue
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Reject / Request Changes Modal */}
      <Modal
        open={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Request Changes on Post"
        size="md"
        footer={
          <div className="flex items-center justify-between w-full">
            <Button variant="outline" size="sm" onClick={() => setRejectModalOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={isSubmitting}
              onClick={handleConfirmReject}
              className="text-danger hover:bg-danger/10 border-danger/40 gap-1.5"
            >
              <XCircle className="w-3.5 h-3.5" /> Return to Author
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <p className="text-xs text-muted">
            Provide feedback explaining what needs to be revised (e.g. caption tone, hashtags, media
            aspect ratio).
          </p>
          <Textarea
            placeholder="e.g. Please trim the caption to under 1,500 characters and update the first hashtag..."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            className="min-h-[100px] text-xs"
          />
        </div>
      </Modal>
    </div>
  );
};
