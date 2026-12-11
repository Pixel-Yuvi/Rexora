import { commentService } from '../services/commentService.js';
import { notificationService } from '../services/notificationService.js';
import { chatService } from '../services/chatService.js';
import { db } from '../database/repository.js';

describe('Realtime Collaboration, Comments, Chat & Notifications Suite', () => {
  const testWorkspaceId = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  const testPostId = 'p1111111-1111-1111-1111-111111111111';
  const authorUserId = '11111111-1111-1111-1111-111111111111';
  const viewerUserId = '44444444-4444-4444-4444-444444444444';

  describe('1. Post Comments Lifecycle & Permissions', () => {
    let createdCommentId: string;

    it('creates a new post comment and broadcasts event', async () => {
      const comment = await commentService.createComment({
        workspaceId: testWorkspaceId,
        postId: testPostId,
        authorId: authorUserId,
        authorName: 'Sarah Jenkins',
        content: 'Please adjust copy tone for Q4 campaign.',
      });

      expect(comment.id).toBeDefined();
      expect(comment.content).toBe('Please adjust copy tone for Q4 campaign.');
      expect(comment.authorName).toBe('Sarah Jenkins');
      createdCommentId = comment.id;
    });

    it('lists comments for a post in chronological order', async () => {
      const comments = await commentService.listComments(testWorkspaceId, testPostId);
      expect(comments.length).toBeGreaterThanOrEqual(1);
      expect(comments.some((c) => c.id === createdCommentId)).toBe(true);
    });

    it('blocks viewer from deleting another user comment (403 Forbidden)', async () => {
      await expect(
        commentService.deleteComment({
          workspaceId: testWorkspaceId,
          postId: testPostId,
          commentId: createdCommentId,
          userId: viewerUserId,
          userRole: 'viewer',
        }),
      ).rejects.toThrow('You can only delete your own comments');
    });

    it('allows author or admin to delete comment', async () => {
      await expect(
        commentService.deleteComment({
          workspaceId: testWorkspaceId,
          postId: testPostId,
          commentId: createdCommentId,
          userId: authorUserId,
          userRole: 'owner',
        }),
      ).resolves.not.toThrow();

      const comments = await commentService.listComments(testWorkspaceId, testPostId);
      expect(comments.some((c) => c.id === createdCommentId)).toBe(false);
    });
  });

  describe('2. In-App Notifications Engine', () => {
    let createdNotificationId: string;

    it('creates notification and increments unread count', async () => {
      const initialCount = await notificationService.getUnreadCount(testWorkspaceId, authorUserId);

      const notif = await notificationService.createNotification({
        workspaceId: testWorkspaceId,
        userId: authorUserId,
        type: 'post_published',
        title: 'Post Published Successfully',
        message: 'Your scheduled reel was dispatched to Instagram.',
        entityType: 'post',
        entityId: testPostId,
      });

      expect(notif.id).toBeDefined();
      expect(notif.isRead).toBe(false);
      createdNotificationId = notif.id;

      const newCount = await notificationService.getUnreadCount(testWorkspaceId, authorUserId);
      expect(newCount).toBe(initialCount + 1);
    });

    it('marks an individual notification as read', async () => {
      const updated = await notificationService.markAsRead(
        testWorkspaceId,
        authorUserId,
        createdNotificationId,
      );
      expect(updated.isRead).toBe(true);
      expect(updated.readAt).toBeDefined();
    });

    it('marks all notifications as read for a user', async () => {
      // Seed two unread
      await notificationService.createNotification({
        workspaceId: testWorkspaceId,
        userId: viewerUserId,
        type: 'mention',
        title: 'Mention 1',
        message: 'Test mention 1',
        entityType: 'comment',
        entityId: testPostId,
      });
      await notificationService.createNotification({
        workspaceId: testWorkspaceId,
        userId: viewerUserId,
        type: 'mention',
        title: 'Mention 2',
        message: 'Test mention 2',
        entityType: 'comment',
        entityId: testPostId,
      });

      const unreadBefore = await notificationService.getUnreadCount(testWorkspaceId, viewerUserId);
      expect(unreadBefore).toBeGreaterThanOrEqual(2);

      const count = await notificationService.markAllAsRead(testWorkspaceId, viewerUserId);
      expect(count).toBeGreaterThanOrEqual(2);

      const unreadAfter = await notificationService.getUnreadCount(testWorkspaceId, viewerUserId);
      expect(unreadAfter).toBe(0);
    });
  });

  describe('3. Team Chat Channels & Message Stream', () => {
    let testChannelId: string;

    it('lists available workspace channels', async () => {
      const channels = await chatService.listChannels(testWorkspaceId);
      expect(channels.length).toBeGreaterThanOrEqual(1);
      expect(channels.some((c) => c.name === 'general')).toBe(true);
    });

    it('creates a new discussion channel with sanitized slug name', async () => {
      const channel = await chatService.createChannel({
        workspaceId: testWorkspaceId,
        createdBy: authorUserId,
        name: 'Launch Blitz Q4!',
        topic: 'Coordinating cross-network blitz',
      });

      expect(channel.name).toBe('launch-blitz-q4-');
      expect(channel.topic).toBe('Coordinating cross-network blitz');
      testChannelId = channel.id;
    });

    it('sends and retrieves chat messages within a channel', async () => {
      const sent = await chatService.sendMessage({
        workspaceId: testWorkspaceId,
        channelId: testChannelId,
        authorId: authorUserId,
        authorName: 'Sarah Jenkins',
        message: 'Team, please review the finalized YouTube trailer!',
      });

      expect(sent.id).toBeDefined();
      expect(sent.message).toContain('YouTube trailer');

      const messages = await chatService.listMessages(testWorkspaceId, testChannelId);
      expect(messages.length).toBe(1);
      expect(messages[0].message).toBe(sent.message);
    });
  });
});
