'use client';

import React, { useState, useMemo, useRef } from 'react';
import { useWorkspacePosts } from '@/hooks/useWorkspacePosts';
import { useDrawer } from '@/hooks/useDrawer';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { useAnimeStagger } from '@/lib/motion';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuItem } from '@/components/ui/dropdown';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import { useRouter } from 'next/navigation';
import type { PostStatus } from '@/types/posts';
import {
  Search,
  Plus,
  CheckCircle2,
  Trash2,
  MoreVertical,
  Eye,
  Copy,
  Edit3,
  Calendar,
  Heart,
  MessageCircle,
} from 'lucide-react';

export const PostsPage: React.FC = () => {
  const { posts, isLoading, error, refreshPosts, deletePost, approvePost, createPost } =
    useWorkspacePosts();
  const { currentWorkspace } = useWorkspace();
  const { openDrawer } = useDrawer();
  const { addToast } = useToast();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const pageRef = useRef<HTMLDivElement>(null);
  useAnimeStagger(pageRef, '[data-anime-stagger]', [activeTab, platformFilter]);

  // Filter and sort posts
  const filteredPosts = useMemo(() => {
    return posts
      .filter((post) => {
        // Tab filtering
        if (activeTab !== 'all' && post.status !== activeTab) {
          return false;
        }
        // Platform filtering
        if (
          platformFilter !== 'all' &&
          !post.targetChannels.some((c) => c.platform === platformFilter)
        ) {
          return false;
        }
        // Search text filtering
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchCaption = post.masterCaption.toLowerCase().includes(q);
          const matchAuthor = post.authorName.toLowerCase().includes(q);
          const matchId = post.id.toLowerCase().includes(q);
          if (!matchCaption && !matchAuthor && !matchId) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const timeA = new Date(a.scheduledAt || a.createdAt).getTime();
        const timeB = new Date(b.scheduledAt || b.createdAt).getTime();
        return sortOrder === 'desc' ? timeB - timeA : timeA - timeB;
      });
  }, [posts, activeTab, platformFilter, searchQuery, sortOrder]);

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredPosts.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredPosts.map((p) => p.id));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleBulkApprove = async () => {
    try {
      await Promise.all(selectedIds.map((id) => approvePost(id)));
      addToast({
        type: 'success',
        title: 'Batch Approved',
        message: `${selectedIds.length} posts have been approved and moved into the publishing queue.`,
      });
      setSelectedIds([]);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Batch Approval Failed',
        message: err instanceof Error ? err.message : 'Unable to approve selected posts.',
      });
    }
  };

  const handleBulkDelete = async () => {
    try {
      await Promise.all(selectedIds.map((id) => deletePost(id)));
      addToast({
        type: 'info',
        title: 'Batch Deleted',
        message: `${selectedIds.length} posts have been removed from the repository.`,
      });
      setSelectedIds([]);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Batch Delete Failed',
        message: err instanceof Error ? err.message : 'Unable to delete selected posts.',
      });
    }
  };

  const handleDuplicate = async (post: (typeof posts)[0]) => {
    try {
      await createPost({
        masterCaption: `Copy of ${post.masterCaption}`,
        platformOverrides: post.platformOverrides,
        mediaUrls: post.mediaUrls,
        thumbnailUrl: post.thumbnailUrl,
        targetChannels: post.targetChannels,
        status: 'draft',
      });
      addToast({
        type: 'success',
        title: 'Post Duplicated',
        message: 'Created a new draft copy of this post.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Duplicate Failed',
        message: err instanceof Error ? err.message : 'Unable to duplicate post.',
      });
    }
  };

  const getStatusBadge = (status: PostStatus) => {
    switch (status) {
      case 'published':
        return <Badge variant="success">Published</Badge>;
      case 'scheduled':
        return <Badge variant="info">Scheduled</Badge>;
      case 'pending_approval':
        return <Badge variant="warning">Pending Review</Badge>;
      case 'approved':
        return <Badge variant="success">Approved</Badge>;
      case 'rejected':
        return <Badge variant="danger">Rejected</Badge>;
      case 'draft':
        return <Badge variant="outline">Draft</Badge>;
      case 'failed':
        return <Badge variant="danger">Failed</Badge>;
      case 'cancelled':
        return <Badge variant="outline">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div ref={pageRef} className="space-y-6">
      {/* Top Banner */}
      <div
        data-anime-stagger
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-heading">
            Posts Repository & Publishing Stream
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Workspace: {currentWorkspace.name} • {posts.length} total posts tracked
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={() => router.push(`/app/${currentWorkspace.slug}/studio`)}
            className="gap-1.5 shadow-sm"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Post
          </Button>
        </div>
      </div>

      {/* Tabs Row */}
      <div className="flex items-center gap-1.5 border-b border-border pb-1 overflow-x-auto no-scrollbar">
        {[
          { id: 'all', label: 'All Posts', count: posts.length },
          {
            id: 'scheduled',
            label: 'Scheduled',
            count: posts.filter((p) => p.status === 'scheduled').length,
          },
          {
            id: 'pending_approval',
            label: 'Pending Review',
            count: posts.filter((p) => p.status === 'pending_approval').length,
          },
          {
            id: 'published',
            label: 'Published',
            count: posts.filter((p) => p.status === 'published').length,
          },
          { id: 'draft', label: 'Drafts', count: posts.filter((p) => p.status === 'draft').length },
          {
            id: 'failed',
            label: 'Failed',
            count: posts.filter((p) => p.status === 'failed').length,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id);
              setSelectedIds([]);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === tab.id
                ? 'bg-primary/10 text-primary font-semibold'
                : 'text-muted hover:text-foreground'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                activeTab === tab.id
                  ? 'bg-primary text-primary-foreground font-bold'
                  : 'bg-surface-elevated text-muted'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Search, Filter & Bulk Action Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface p-3 rounded-xl border border-border">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              type="text"
              placeholder="Search by caption, author, or #id..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 text-xs h-9 bg-surface-elevated"
            />
          </div>

          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="px-2.5 py-2 rounded-lg border border-border bg-surface-elevated text-xs font-mono text-foreground focus:outline-hidden"
          >
            <option value="all">All Networks</option>
            <option value="instagram">Instagram</option>
            <option value="youtube">YouTube</option>
            <option value="facebook">Facebook</option>
          </select>
        </div>

        {/* Bulk Action Controls */}
        {selectedIds.length > 0 ? (
          <div className="flex items-center gap-2 bg-primary/10 border border-primary/30 px-3 py-1.5 rounded-lg animate-in fade-in duration-200">
            <span className="text-xs font-semibold text-primary">
              {selectedIds.length} post{selectedIds.length > 1 ? 's' : ''} selected
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={handleBulkApprove}
              className="h-7 text-xs gap-1"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
              Approve All
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleBulkDelete}
              className="h-7 text-xs gap-1 text-danger hover:bg-danger/10"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete All
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-muted">
            <button
              onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
              className="hover:text-foreground font-mono flex items-center gap-1"
            >
              <span>Sort: {sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}</span>
            </button>
          </div>
        )}
      </div>

      {/* High-Density Posts Table */}
      {isLoading ? (
        <div className="space-y-3 rounded-xl border border-border bg-surface p-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : error ? (
        <ErrorState
          title="Unable to Load Workspace Posts"
          message={error}
          onRetry={() => void refreshPosts()}
        />
      ) : filteredPosts.length === 0 ? (
        <EmptyState
          title="No posts found"
          description={
            searchQuery
              ? `No posts matched "${searchQuery}". Try adjusting your filters.`
              : 'No posts currently exist in this status view.'
          }
          action={
            <Button size="sm" onClick={() => router.push(`/app/${currentWorkspace.slug}/studio`)}>
              Compose First Post
            </Button>
          }
        />
      ) : (
        <div className="rounded-xl border border-border bg-surface overflow-hidden shadow-xs">
          <Table>
            <TableHeader className="bg-surface-elevated/60">
              <TableRow>
                <TableHead className="w-10">
                  <input
                    type="checkbox"
                    checked={
                      selectedIds.length === filteredPosts.length && filteredPosts.length > 0
                    }
                    onChange={toggleSelectAll}
                    className="rounded border-border"
                  />
                </TableHead>
                <TableHead className="w-16">Preview</TableHead>
                <TableHead>Post Details & Networks</TableHead>
                <TableHead className="w-36">Status</TableHead>
                <TableHead className="w-40">Schedule / Date</TableHead>
                <TableHead className="w-32 text-right">Performance</TableHead>
                <TableHead className="w-12 text-center"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPosts.map((post) => {
                const isSelected = selectedIds.includes(post.id);
                return (
                  <TableRow
                    key={post.id}
                    className={`hover:bg-surface-elevated/40 transition-colors ${
                      isSelected ? 'bg-primary/5' : ''
                    }`}
                  >
                    {/* Checkbox */}
                    <TableCell>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectRow(post.id)}
                        className="rounded border-border"
                      />
                    </TableCell>

                    {/* Thumbnail */}
                    <TableCell>
                      {post.thumbnailUrl ? (
                        <div
                          onClick={() => openDrawer(post.id)}
                          className="w-12 h-12 rounded-lg overflow-hidden border border-border cursor-pointer hover:border-primary transition-colors bg-surface-elevated shrink-0"
                        >
                          <img
                            src={post.thumbnailUrl}
                            alt="thumb"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div
                          onClick={() => openDrawer(post.id)}
                          className="w-12 h-12 rounded-lg border border-dashed border-border flex items-center justify-center text-muted text-[10px] font-mono cursor-pointer bg-surface-elevated shrink-0"
                        >
                          TEXT
                        </div>
                      )}
                    </TableCell>

                    {/* Caption & Channels */}
                    <TableCell>
                      <div className="space-y-1.5 max-w-xl">
                        <p
                          onClick={() => openDrawer(post.id)}
                          className="text-xs font-medium text-foreground hover:text-primary cursor-pointer line-clamp-2 leading-relaxed"
                        >
                          {post.masterCaption}
                        </p>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] font-mono text-muted">
                            By {post.authorName}
                          </span>
                          <span className="text-muted">•</span>
                          {post.targetChannels.map((c) => (
                            <Badge
                              key={c.channelId}
                              variant="outline"
                              className={`text-[10px] font-mono px-1.5 py-0 border ${
                                c.platform === 'youtube'
                                  ? 'border-red-500/40 text-red-400 bg-red-500/10'
                                  : c.platform === 'instagram'
                                    ? 'border-pink-500/40 text-pink-400 bg-pink-500/10'
                                    : 'border-blue-500/40 text-blue-400 bg-blue-500/10'
                              }`}
                            >
                              {c.platform === 'youtube'
                                ? 'YT'
                                : c.platform === 'instagram'
                                  ? 'IG'
                                  : 'FB'}{' '}
                              {c.handle}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </TableCell>

                    {/* Status Badge */}
                    <TableCell>
                      <div className="space-y-1">
                        {getStatusBadge(post.status)}
                        {post.failureReason && (
                          <p
                            className="text-[10px] text-danger truncate max-w-xs"
                            title={post.failureReason}
                          >
                            {post.failureReason}
                          </p>
                        )}
                      </div>
                    </TableCell>

                    {/* Schedule / Date */}
                    <TableCell>
                      <div className="text-xs font-mono space-y-0.5">
                        <div className="flex items-center gap-1 text-foreground">
                          <Calendar className="w-3 h-3 text-muted" />
                          <span>
                            {post.scheduledAt
                              ? new Date(post.scheduledAt).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                })
                              : 'Unscheduled'}
                          </span>
                        </div>
                        <div className="text-[10px] text-muted">
                          {post.scheduledAt
                            ? new Date(post.scheduledAt).toLocaleTimeString('en-US', {
                                hour: '2-digit',
                                minute: '2-digit',
                              }) + ' UTC'
                            : 'Staged in Drafts'}
                        </div>
                      </div>
                    </TableCell>

                    {/* Performance Metrics */}
                    <TableCell className="text-right">
                      {post.status === 'published' &&
                      (post.viewsCount !== undefined || post.likesCount !== undefined) ? (
                        <div className="text-xs font-mono space-y-0.5">
                          <div className="flex items-center justify-end gap-1 text-emerald-400 font-semibold">
                            <Eye className="w-3 h-3" />
                            <span>
                              {post.viewsCount !== undefined
                                ? post.viewsCount.toLocaleString()
                                : '—'}
                            </span>
                          </div>
                          <div className="flex items-center justify-end gap-2 text-[10px] text-muted">
                            <span className="flex items-center gap-0.5">
                              <Heart className="w-2.5 h-2.5" />
                              {post.likesCount ?? 0}
                            </span>
                            <span className="flex items-center gap-0.5">
                              <MessageCircle className="w-2.5 h-2.5" />
                              {post.commentsCount ?? 0}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs font-mono text-muted/60">—</span>
                      )}
                    </TableCell>

                    {/* Actions Menu */}
                    <TableCell className="text-center">
                      <DropdownMenu
                        trigger={
                          <button className="p-1 hover:bg-surface-elevated rounded-md text-muted hover:text-foreground">
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        }
                      >
                        <DropdownMenuItem onClick={() => openDrawer(post.id)}>
                          <Eye className="w-3.5 h-3.5 mr-2" /> Inspect Details
                        </DropdownMenuItem>
                        {post.status !== 'published' && (
                          <DropdownMenuItem
                            onClick={() =>
                              router.push(
                                `/app/${currentWorkspace.slug}/studio?postId=${encodeURIComponent(post.id)}`,
                              )
                            }
                          >
                            <Edit3 className="w-3.5 h-3.5 mr-2" /> Edit in Studio
                          </DropdownMenuItem>
                        )}
                        {post.status === 'pending_approval' && (
                          <DropdownMenuItem
                            onClick={async () => {
                              try {
                                await approvePost(post.id);
                                addToast({
                                  type: 'success',
                                  title: 'Post Approved',
                                  message: `Post #${post.id} is now scheduled.`,
                                });
                              } catch (err) {
                                addToast({
                                  type: 'error',
                                  title: 'Approval Failed',
                                  message:
                                    err instanceof Error ? err.message : 'Unable to approve post.',
                                });
                              }
                            }}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 mr-2 text-emerald-400" /> Approve
                            Post
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onClick={() => void handleDuplicate(post)}>
                          <Copy className="w-3.5 h-3.5 mr-2" /> Duplicate Post
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={async () => {
                            try {
                              await deletePost(post.id);
                              addToast({
                                type: 'info',
                                title: 'Post Deleted',
                                message: `Post #${post.id} was deleted.`,
                              });
                            } catch (err) {
                              addToast({
                                type: 'error',
                                title: 'Delete Failed',
                                message:
                                  err instanceof Error ? err.message : 'Unable to delete post.',
                              });
                            }
                          }}
                          className="text-danger focus:text-danger"
                        >
                          <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete Post
                        </DropdownMenuItem>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};
