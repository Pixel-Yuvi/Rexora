import { NotificationRecord } from '../database/repository.js';
import { getNotificationRepository } from '../database/persistentRepositories.js';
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
    unreadOnly = false,
    accessToken?: string,
  ): Promise<NotificationRecord[]> {
    return getNotificationRepository().listForUser(workspaceId, userId, unreadOnly, accessToken);
  }

  public async createNotification(params: CreateNotificationParams): Promise<NotificationRecord> {
    const notification = await getNotificationRepository().create({
      workspaceId: params.workspaceId,
      userId: params.userId,
      actorId: params.actorId,
      actorName: params.actorName,
      type: params.type,
      title: params.title,
      message: params.message,
      entityType: params.entityType,
      entityId: params.entityId,
    });

    const userChannel = `${realtimeService.getWorkspaceChannel(params.workspaceId)}:user:${params.userId}`;
    await realtimeService.broadcast(userChannel, 'notification:new', {
      notification,
      targetUserId: params.userId,
    });

    return notification;
  }

  public async markAsRead(
    workspaceId: string,
    userId: string,
    notificationId: string,
    accessToken?: string,
  ): Promise<NotificationRecord> {
    const notification = await getNotificationRepository().markAsRead(
      workspaceId,
      userId,
      notificationId,
      accessToken,
    );

    if (!notification) {
      throw new NotFoundError(`Notification ${notificationId} not found.`);
    }

    return notification;
  }

  public async markAllAsRead(
    workspaceId: string,
    userId: string,
    accessToken?: string,
  ): Promise<number> {
    return getNotificationRepository().markAllAsRead(workspaceId, userId, accessToken);
  }

  public async getUnreadCount(
    workspaceId: string,
    userId: string,
    accessToken?: string,
  ): Promise<number> {
    return getNotificationRepository().getUnreadCount(workspaceId, userId, accessToken);
  }
}

export const notificationService = new NotificationService();
