import { Request, Response, NextFunction } from 'express';
import { notificationService } from '../services/notificationService.js';
import { UnauthorizedError } from '../utils/problemDetails.js';
import { getWorkspaceId } from '../utils/workspaceHelper.js';

export class NotificationController {
  public async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new UnauthorizedError();
      const workspaceId = getWorkspaceId(req);
      const unreadOnly = req.query.unread === 'true';

      const notifications = await notificationService.listNotifications(
        workspaceId,
        req.user.id,
        unreadOnly,
        req.accessToken,
      );
      const unreadCount = await notificationService.getUnreadCount(
        workspaceId,
        req.user.id,
        req.accessToken,
      );

      res.json({
        data: notifications,
        meta: { unreadCount },
      });
    } catch (err) {
      next(err);
    }
  }

  public async markRead(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new UnauthorizedError();
      const workspaceId = getWorkspaceId(req);
      const { id } = req.params;

      const updated = await notificationService.markAsRead(
        workspaceId,
        req.user.id,
        id,
        req.accessToken,
      );
      res.json({ data: updated });
    } catch (err) {
      next(err);
    }
  }

  public async markAllRead(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new UnauthorizedError();
      const workspaceId = getWorkspaceId(req);

      const count = await notificationService.markAllAsRead(
        workspaceId,
        req.user.id,
        req.accessToken,
      );
      res.json({ message: 'All notifications marked as read', count });
    } catch (err) {
      next(err);
    }
  }
}

export const notificationController = new NotificationController();
