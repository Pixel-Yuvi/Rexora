'use client';

import React from 'react';
import { useDrawer } from '@/hooks/useDrawer';
import { useDemoStore } from '@/store/demo-store';
import { useWorkspacePosts } from '@/hooks/useWorkspacePosts';
import { Drawer } from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import { CheckCircle2, Trash2, Clock } from 'lucide-react';

export const ContextualDrawer: React.FC = () => {
  const { isOpen, drawerId, closeDrawer } = useDrawer();
  const { media, channels, team } = useDemoStore();
  const { posts, isAuthenticated, approvePost, deletePost } = useWorkspacePosts();
  const { addToast } = useToast();

  if (!isOpen || !drawerId) return null;

  // Drawer ID format: post UUID, media_01, chan_yt_1, usr_elena
  const post = posts.find((p) => p.id === drawerId);
  const mediaAsset = isAuthenticated ? undefined : media.find((m) => m.id === drawerId);
  const channel = isAuthenticated ? undefined : channels.find((c) => c.id === drawerId);
  const member = isAuthenticated ? undefined : team.find((t) => t.id === drawerId);

  const handleApprove = async () => {
    if (post) {
      try {
        await approvePost(post.id);
        addToast({
          type: 'success',
          title: 'Post Approved',
          message: `Post #${post.id} approved and placed in the automated publishing queue.`,
        });
        closeDrawer();
      } catch (err) {
        addToast({
          type: 'error',
          title: 'Approval Failed',
          message: err instanceof Error ? err.message : 'Unable to approve post.',
        });
      }
    }
  };

  const handleDelete = async () => {
    if (post) {
      try {
        await deletePost(post.id);
        addToast({
          type: 'info',
          title: 'Post Deleted',
          message: `Post #${post.id} was removed.`,
        });
        closeDrawer();
      } catch (err) {
        addToast({
          type: 'error',
          title: 'Delete Failed',
          message: err instanceof Error ? err.message : 'Unable to delete post.',
        });
      }
    }
  };

  return (
    <Drawer
      open={isOpen}
      onClose={closeDrawer}
      title={
        post
          ? `Post Inspection: #${post.id}`
          : mediaAsset
            ? `Media Inspection: ${mediaAsset.title}`
            : channel
              ? `Channel: ${channel.displayName}`
              : member
                ? `Member Profile: ${member.name}`
                : `Entity Inspection (${drawerId})`
      }
      subtitle="Contextual inspector synchronized with active application state"
      footer={
        <div className="flex items-center justify-between gap-3 w-full">
          {post ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDelete}
                className="text-danger hover:bg-danger/10 text-xs gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </Button>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={closeDrawer} className="text-xs">
                  Close
                </Button>
                {post.status === 'pending_approval' && (
                  <Button
                    size="sm"
                    onClick={handleApprove}
                    className="gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-500 text-white"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve & Schedule
                  </Button>
                )}
              </div>
            </>
          ) : (
            <Button variant="outline" size="sm" onClick={closeDrawer} className="w-full text-xs">
              Close Inspector
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-4">
        {/* POST INSPECTION */}
        {post && (
          <>
            <div className="p-3.5 rounded-xl border border-border bg-surface-elevated space-y-2">
              <div className="flex items-center justify-between">
                <Badge
                  variant={
                    post.status === 'published'
                      ? 'success'
                      : post.status === 'scheduled'
                        ? 'info'
                        : post.status === 'pending_approval'
                          ? 'warning'
                          : 'outline'
                  }
                >
                  {post.status.toUpperCase()}
                </Badge>
                <span className="text-xs font-mono text-muted flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-primary" />
                  {post.scheduledAt ? new Date(post.scheduledAt).toUTCString() : 'Draft Mode'}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-foreground whitespace-pre-wrap font-sans">
                {post.masterCaption}
              </p>
            </div>

            {post.thumbnailUrl && (
              <div className="rounded-xl overflow-hidden border border-border bg-black max-h-52 flex items-center justify-center">
                <img
                  src={post.thumbnailUrl}
                  alt="Preview"
                  className="max-h-52 w-auto object-contain"
                />
              </div>
            )}

            <div className="space-y-2">
              <span className="text-[10px] font-mono font-semibold uppercase text-muted tracking-wider">
                Target Channels
              </span>
              <div className="flex flex-wrap gap-1.5">
                {post.targetChannels.map((c) => (
                  <Badge key={c.channelId} variant="outline" className="text-xs font-mono">
                    {c.platform.toUpperCase()} • {c.handle}
                  </Badge>
                ))}
              </div>
            </div>

            {post.status === 'published' && (
              <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-surface-elevated border border-border text-xs font-mono text-center">
                <div>
                  <span className="text-muted text-[10px] block">Views</span>
                  <span className="font-bold text-emerald-400">
                    {post.viewsCount !== undefined ? post.viewsCount.toLocaleString() : '—'}
                  </span>
                </div>
                <div>
                  <span className="text-muted text-[10px] block">Likes</span>
                  <span className="font-bold text-foreground">
                    {post.likesCount !== undefined ? post.likesCount.toLocaleString() : '—'}
                  </span>
                </div>
                <div>
                  <span className="text-muted text-[10px] block">Comments</span>
                  <span className="font-bold text-foreground">
                    {post.commentsCount !== undefined ? post.commentsCount : '—'}
                  </span>
                </div>
              </div>
            )}

            <div className="p-3 rounded-lg border border-border bg-surface text-xs space-y-1 font-mono text-muted">
              <span className="font-bold text-foreground font-sans">Audit Trail:</span>
              <p>
                Author: {post.authorName} ({post.authorId})
              </p>
              <p>Created: {new Date(post.createdAt).toLocaleString()}</p>
              <p>Updated: {new Date(post.updatedAt).toLocaleString()}</p>
            </div>
          </>
        )}

        {/* MEDIA INSPECTION */}
        {mediaAsset && (
          <>
            <div className="rounded-xl overflow-hidden border border-border bg-black max-h-52 flex items-center justify-center">
              <img
                src={mediaAsset.url}
                alt={mediaAsset.title}
                className="max-h-52 w-auto object-contain"
              />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono p-3 rounded-xl bg-surface-elevated border border-border">
              <div>
                <span className="text-muted block text-[10px]">Aspect Ratio</span>
                <span className="font-bold text-foreground">{mediaAsset.aspectRatio}</span>
              </div>
              <div>
                <span className="text-muted block text-[10px]">Dimensions</span>
                <span className="font-bold text-foreground">
                  {mediaAsset.width}×{mediaAsset.height}
                </span>
              </div>
              <div>
                <span className="text-muted block text-[10px]">Size</span>
                <span className="font-bold text-foreground">
                  {(mediaAsset.sizeBytes / 1000000).toFixed(2)} MB
                </span>
              </div>
              <div>
                <span className="text-muted block text-[10px]">Format</span>
                <span className="font-bold text-foreground">{mediaAsset.mimeType}</span>
              </div>
            </div>
          </>
        )}

        {/* CHANNEL INSPECTION */}
        {channel && (
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-elevated border border-border">
              <img
                src={channel.avatarUrl}
                alt={channel.displayName}
                className="w-12 h-12 rounded-full object-cover"
              />
              <div>
                <h4 className="text-sm font-bold text-foreground">{channel.displayName}</h4>
                <p className="text-xs font-mono text-muted">{channel.handle}</p>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-surface-elevated border border-border text-xs font-mono space-y-1">
              <p className="text-muted">
                Followers:{' '}
                <span className="text-foreground font-bold">
                  {channel.followersCount.toLocaleString()}
                </span>
              </p>
              <p className="text-muted">
                Status:{' '}
                <span className="text-emerald-400 font-bold">{channel.status.toUpperCase()}</span>
              </p>
              <p className="text-muted">
                Last Synced:{' '}
                <span className="text-foreground">
                  {new Date(channel.lastSyncedAt).toLocaleString()}
                </span>
              </p>
            </div>
          </div>
        )}

        {/* MEMBER INSPECTION */}
        {member && (
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-elevated border border-border">
              <img
                src={member.avatarUrl}
                alt={member.name}
                className="w-12 h-12 rounded-full object-cover"
              />
              <div>
                <h4 className="text-sm font-bold text-foreground">{member.name}</h4>
                <p className="text-xs font-mono text-muted">{member.email}</p>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-surface-elevated border border-border text-xs font-mono space-y-1">
              <p className="text-muted">
                Role: <span className="text-primary font-bold">{member.role.toUpperCase()}</span>
              </p>
              <p className="text-muted">
                2FA:{' '}
                <span className="text-foreground">
                  {member.twoFactorEnabled ? 'Enabled' : 'Disabled'}
                </span>
              </p>
              <p className="text-muted">
                Last Active: <span className="text-foreground">{member.lastActiveAt}</span>
              </p>
            </div>
          </div>
        )}
      </div>
    </Drawer>
  );
};
