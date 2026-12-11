'use client';

import React, { useState, useEffect } from 'react';
import { Send, Trash2, MessageSquare } from 'lucide-react';
import { useRealtime, emitRealtimeEvent } from '../../hooks/useRealtime';

export interface CommentItem {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  createdAt: string;
}

interface PostCommentThreadProps {
  postId: string;
  workspaceId: string;
  currentUser?: { id: string; name: string; avatar: string; role?: string };
}

export const PostCommentThread: React.FC<PostCommentThreadProps> = ({
  postId,
  workspaceId,
  currentUser = {
    id: 'user-current',
    name: 'You',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
    role: 'editor',
  },
}) => {
  const storageKey = `rexora_comments_${postId}`;
  const [comments, setComments] = useState<CommentItem[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback on corrupt JSON
    }
    return [
      {
        id: 'c-1',
        postId,
        authorId: 'user-elena',
        authorName: 'the owner',
        authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
        content:
          'Please double-check the thumbnail aspect ratio before scheduling to YouTube Shorts.',
        createdAt: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: 'c-2',
        postId,
        authorId: 'user-marcus',
        authorName: 'Utkarsh',
        authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
        content: 'Updated to vertical 9:16 format with high contrast subtitle overlays!',
        createdAt: new Date(Date.now() - 1800000).toISOString(),
      },
    ];
  });

  const [newContent, setNewContent] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(comments));
    } catch {
      // Ignore quota errors
    }
  }, [comments, storageKey]);

  // Subscribe to real-time incoming comments on post channel
  useRealtime({
    channelName: `post:${postId}`,
    event: 'comment:created',
    callback: (payload: { comment: CommentItem }) => {
      if (payload?.comment && payload.comment.authorId !== currentUser.id) {
        setComments((prev) => {
          if (prev.some((c) => c.id === payload.comment.id)) return prev;
          return [...prev, payload.comment];
        });
      }
    },
  });

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newContent.trim()) return;

    const newComment: CommentItem = {
      id: `c-${Date.now()}`,
      postId,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorAvatar: currentUser.avatar,
      content: newContent.trim(),
      createdAt: new Date().toISOString(),
    };

    setComments((prev) => [...prev, newComment]);
    setNewContent('');

    // Emit Realtime event across post channel
    emitRealtimeEvent(`post:${postId}`, 'comment:created', { comment: newComment });
    emitRealtimeEvent(`workspace:${workspaceId}`, 'notification:new', {
      notification: {
        id: `n-${Date.now()}`,
        type: 'mention',
        title: 'New Comment Added',
        message: `${currentUser.name} commented on this post draft.`,
        entityType: 'post',
        entityId: postId,
        isRead: false,
        createdAt: new Date().toISOString(),
      },
    });
  };

  const handleDelete = (commentId: string) => {
    setComments((prev) => prev.filter((c) => c.id !== commentId));
    emitRealtimeEvent(`post:${postId}`, 'comment:deleted', { commentId });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div className="flex flex-col h-full bg-surface-card border border-border-subtle rounded-xl p-4">
      <div className="flex items-center justify-between pb-3 border-b border-border-subtle mb-3">
        <div className="flex items-center space-x-2 text-sm font-semibold text-text-primary">
          <MessageSquare className="w-4 h-4 text-emerald-400" />
          <span>Feedback & Review Thread</span>
        </div>
        <span className="text-xs text-text-muted bg-surface-muted px-2 py-0.5 rounded-full">
          {comments.length} notes
        </span>
      </div>

      {/* Comment List */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1 max-h-72">
        {comments.map((comment) => {
          const isOwn = comment.authorId === currentUser.id;
          return (
            <div
              key={comment.id}
              className={`p-3 rounded-lg text-xs transition-colors ${
                isOwn
                  ? 'bg-surface-elevated/70 border border-emerald-500/20'
                  : 'bg-surface-muted/50 border border-border-subtle'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center space-x-2">
                  <img
                    src={comment.authorAvatar}
                    alt={comment.authorName}
                    className="w-5 h-5 rounded-full object-cover"
                  />
                  <span className="font-medium text-text-primary">{comment.authorName}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] text-text-muted">
                    {new Date(comment.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  {isOwn && (
                    <button
                      onClick={() => handleDelete(comment.id)}
                      className="text-text-muted hover:text-rose-400 p-0.5 rounded"
                      title="Delete comment"
                      aria-label="Delete comment"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
              <p className="text-text-secondary leading-relaxed pl-7">{comment.content}</p>
            </div>
          );
        })}
      </div>

      {/* New Comment Input */}
      <form onSubmit={handleSubmit} className="mt-3 pt-3 border-t border-border-subtle">
        <div className="relative">
          <textarea
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Leave revision feedback (⌘Enter to post)..."
            rows={2}
            className="w-full bg-surface-base border border-border-subtle rounded-lg p-2.5 pr-10 text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-none"
          />
          <button
            type="submit"
            disabled={!newContent.trim()}
            className="absolute bottom-2.5 right-2.5 p-1.5 rounded-md bg-emerald-500 text-slate-950 hover:bg-emerald-400 disabled:opacity-40 disabled:hover:bg-emerald-500 transition-colors"
            title="Post comment"
            aria-label="Post comment"
          >
            <Send className="w-3 h-3" />
          </button>
        </div>
      </form>
    </div>
  );
};
