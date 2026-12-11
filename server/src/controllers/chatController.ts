import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { chatService } from '../services/chatService.js';
import { UnauthorizedError } from '../utils/problemDetails.js';
import { getWorkspaceId } from '../utils/workspaceHelper.js';
import { uuidString } from '../utils/uuidSchema.js';

export const createChannelSchema = z.object({
  name: z.string().min(2, 'Channel name must be at least 2 characters').max(50),
  topic: z.string().max(200).optional(),
  isPrivate: z.boolean().optional(),
  memberIds: z.array(uuidString()).max(100).optional(),
});

const listMessagesQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(50),
});

export const sendMessageSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty').max(5000),
  attachments: z.array(z.record(z.string(), z.unknown())).optional(),
});

export class ChatController {
  public async listChannels(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const workspaceId = getWorkspaceId(req);
      const channels = await chatService.listChannels(workspaceId, req.user?.id, req.accessToken);
      res.json({ data: channels });
    } catch (err) {
      next(err);
    }
  }

  public async createChannel(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new UnauthorizedError();
      const workspaceId = getWorkspaceId(req);
      const body = createChannelSchema.parse(req.body);

      const channel = await chatService.createChannel({
        workspaceId,
        createdBy: req.user.id,
        accessToken: req.accessToken,
        ...body,
      });

      res.status(201).json({ data: channel });
    } catch (err) {
      next(err);
    }
  }

  public async listMessages(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const workspaceId = getWorkspaceId(req);
      const { channelId } = req.params;
      const { limit } = listMessagesQuerySchema.parse(req.query);

      const messages = await chatService.listMessages(
        workspaceId,
        channelId,
        limit,
        req.user?.id,
        req.accessToken,
      );
      res.json({ data: messages });
    } catch (err) {
      next(err);
    }
  }

  public async sendMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new UnauthorizedError();
      const workspaceId = getWorkspaceId(req);
      const { channelId } = req.params;
      const { message, attachments } = sendMessageSchema.parse(req.body);

      const sent = await chatService.sendMessage({
        workspaceId,
        channelId,
        authorId: req.user.id,
        authorName: req.user.email.split('@')[0],
        message,
        attachments,
        accessToken: req.accessToken,
      });

      res.status(201).json({ data: sent });
    } catch (err) {
      next(err);
    }
  }
}

export const chatController = new ChatController();
