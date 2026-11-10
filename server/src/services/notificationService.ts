import crypto from 'crypto';
import { db, NotificationRecord } from '../database/repository.js';
import { realtimeService } from './realtimeService.js';
import { NotFoundError } from '../utils/problemDetails.js';

export interface CreateNotificationParams {
  workspaceId: string;
  userId: string;
  actorId?: string;
  actorName?: string;
  type: NotificationRecord['type'];
  title: string;
  message: string;
  entityType: NotificationRecord['entityType'];
  entityId: string;
}

export class NotificationService {
  public async listNotifications(
    workspaceId: string,
    userId: string,
    unreadOnly = false
  ): Promise<NotificationRecord[]> {
    return db.notifications
      .filter((n) => {
        if (n.workspaceId !== workspaceId || n.userId !== userId) return false;
        if (unreadOnly && n.isRead) return false;
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public async createNotification(params: CreateNotificationParams): Promise<NotificationRecord> {
    const notification: NotificationRecord = {
      id: crypto.randomUUID(),
      workspaceId: params.workspaceId,
      userId: params.userId,
      actorId: params.actorId,
      actorName: params.actorName,
      type: params.type,
      title: params.title,
      message: params.message,
      entityType: params.entityType,
      entityId: params.entityId,
      isRead: false,
      createdAt: new Date().toISOString(),
    };

    db.notifications.push(notification);

    // Broadcast across workspace
    const wsChannel = realtimeService.getWorkspaceChannel(params.workspaceId);
    await realtimeService.broadcast(wsChannel, 'notification:new', {
      notification,
      targetUserId: params.userId,
    });

    return notification;
  }

  public async markAsRead(
    workspaceId: string,
    userId: string,
    notificationId: string
  ): Promise<NotificationRecord> {
    const notification = db.notifications.find(
      (n) => n.id === notificationId && n.workspaceId === workspaceId && n.userId === userId
    );

    if (!notification) {
      throw new NotFoundError(`Notification ${notificationId} not found.`);
    }

    notification.isRead = true;
    notification.readAt = new Date().toISOString();
    return notification;
  }

  public async markAllAsRead(workspaceId: string, userId: string): Promise<number> {
    const now = new Date().toISOString();
    let updatedCount = 0;

    for (const n of db.notifications) {
      if (n.workspaceId === workspaceId && n.userId === userId && !n.isRead) {
        n.isRead = true;
        n.readAt = now;
        updatedCount++;
      }
    }

    return updatedCount;
  }

  public async getUnreadCount(workspaceId: string, userId: string): Promise<number> {
    return db.notifications.filter(
      (n) => n.workspaceId === workspaceId && n.userId === userId && !n.isRead
    ).length;
  }
}

export const notificationService = new NotificationService();
