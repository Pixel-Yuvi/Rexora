import React, { useState } from 'react';
import { useDemoStore } from '@/store/demo-store';
import { useDrawer } from '@/hooks/useDrawer';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { Textarea } from '@/components/ui/textarea';
import { EmptyState } from '@/components/ui/empty-state';
import { useToast } from '@/components/ui/toast';
import {
  CheckCircle2,
  XCircle,
  Eye,
  Clock,
  Send,
} from 'lucide-react';

export const ApprovalsPage: React.FC = () => {
  const { posts, approvePost, rejectPost } = useDemoStore();
  const { openDrawer } = useDrawer();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [commentsMap, setCommentsMap] = useState<Record<string, string>>({});

  const pendingPosts = posts.filter((p) => p.status === 'pending_approval');
  const approvedPosts = posts.filter((p) => p.status === 'scheduled');
  const rejectedPosts = posts.filter((p) => p.status === 'draft' && p.failureReason);

  const displayedPosts =
    activeTab === 'pending'
      ? pendingPosts
      : activeTab === 'approved'
      ? approvedPosts
      : rejectedPosts;

  const handleApprove = (id: string) => {
    approvePost(id);
    addToast({
      type: 'success',
      title: 'Post Approved',
      message: `Post #${id} has been approved and moved into the automated publishing pipeline.`,
    });
  };

  const handleOpenReject = (id: string) => {
    setSelectedPostId(id);
    setRejectReason('');
    setRejectModalOpen(true);
  };

  const handleConfirmReject = () => {
    if (!selectedPostId) return;
    rejectPost(selectedPostId, rejectReason || 'Revisions requested by lead editor.');
    setRejectModalOpen(false);
    addToast({
      type: 'info',
      title: 'Changes Requested',
      message: `Post #${selectedPostId} was returned to the author with your revision notes.`,
    });
  };

  const handleCommentChange = (id: string, text: string) => {
    setCommentsMap((prev) => ({ ...prev, [id]: text }));
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
            Client & Multi-Person Approvals Gateway
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Role-gated review checkpoint for multi-account publishing ({pendingPosts.length} pending review)
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-1">
        {[
          { id: 'pending' as const, label: 'Pending Review', count: pendingPosts.length, color: 'text-amber-400 bg-amber-500/10' },
          { id: 'approved' as const, label: 'Approved Queue', count: approvedPosts.length, color: 'text-emerald-400 bg-emerald-500/10' },
          { id: 'rejected' as const, label: 'Needs Revision', count: rejectedPosts.length, color: 'text-muted bg-surface-elevated' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-2 rounded-xl text-xs font-medium transition-all flex items-center gap-2 ${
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

      {/* Posts List */}
      {displayedPosts.length === 0 ? (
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
              className="border-border bg-surface overflow-hidden hover:border-primary/60 transition-all"
            >
              <CardContent className="p-5 space-y-4">
                {/* Header: Author + Channels + Date */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border/60">
                  <div className="flex items-center gap-3">
                    <img
                      src={post.authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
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

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      {post.targetChannels.map((c) => (
                        <Badge
                          key={c.channelId}
                          variant="outline"
                          className="text-[10px] font-mono px-2 py-0.5 border-white/20"
                        >
                          {c.platform.toUpperCase()} ({c.handle})
                        </Badge>
                      ))}
                    </div>

                    <div className="text-xs font-mono text-primary flex items-center gap-1 pl-2 border-l border-border">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{post.scheduledAt ? 'Scheduled' : 'Draft'}</span>
                    </div>
                  </div>
                </div>

                {/* Body: Caption + Media Preview */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                  <div className="md:col-span-8 space-y-3">
                    <div className="p-3.5 rounded-xl border border-border bg-surface-elevated text-xs leading-relaxed text-foreground whitespace-pre-wrap font-sans">
                      {post.masterCaption}
                    </div>

                    {post.failureReason && (
                      <div className="p-3 rounded-lg border border-amber-500/40 bg-amber-500/10 text-xs text-amber-300">
                        <span className="font-semibold">Reviewer Feedback: </span>
                        {post.failureReason}
                      </div>
                    )}

                    {/* Inline Comment Input */}
                    {activeTab === 'pending' && (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Add editorial review note or request edits..."
                          value={commentsMap[post.id] || ''}
                          onChange={(e) => handleCommentChange(post.id, e.target.value)}
                          className="flex-1 px-3 py-1.5 rounded-lg border border-border bg-surface-elevated text-xs text-foreground focus:outline-hidden"
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            addToast({
                              type: 'info',
                              title: 'Note Recorded',
                              message: 'Review note attached to submission thread.',
                            });
                          }}
                          className="gap-1 text-xs text-primary"
                        >
                          <Send className="w-3 h-3" /> Note
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Media Thumbnail */}
                  <div className="md:col-span-4">
                    {post.thumbnailUrl ? (
                      <div
                        onClick={() => openDrawer(post.id)}
                        className="rounded-xl overflow-hidden border border-border bg-surface-elevated aspect-video sm:aspect-square relative group/media cursor-pointer"
                      >
                        <img
                          src={post.thumbnailUrl}
                          alt="Asset"
                          className="w-full h-full object-cover group-hover/media:scale-105 transition-transform"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/media:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-mono gap-1">
                          <Eye className="w-4 h-4" /> Inspect Asset
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-border p-6 text-center text-muted text-xs font-mono bg-surface-elevated">
                        Text-Only Publication
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-border/60">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openDrawer(post.id)}
                    className="text-xs gap-1.5 text-muted hover:text-foreground"
                  >
                    <Eye className="w-3.5 h-3.5" /> Full Inspection Drawer
                  </Button>

                  {activeTab === 'pending' && (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenReject(post.id)}
                        className="text-danger hover:bg-danger/10 border-danger/30 text-xs gap-1.5"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Request Changes
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleApprove(post.id)}
                        className="gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> 1-Click Approve & Schedule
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
            Provide feedback explaining what needs to be revised (e.g. caption tone, hashtags, media aspect ratio).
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
