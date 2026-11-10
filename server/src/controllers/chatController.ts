import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { chatService } from '../services/chatService.js';
import { UnauthorizedError } from '../utils/problemDetails.js';
import { getWorkspaceId } from '../utils/workspaceHelper.js';

export const createChannelSchema = z.object({
  name: z.string().min(2, 'Channel name must be at least 2 characters').max(50),
  topic: z.string().max(200).optional(),
  isPrivate: z.boolean().optional(),
});

export const sendMessageSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty').max(5000),
  attachments: z.array(z.record(z.unknown())).optional(),
});

export class ChatController {
  public async listChannels(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const workspaceId = getWorkspaceId(req);
      const channels = await chatService.listChannels(workspaceId);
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
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 50;

      const messages = await chatService.listMessages(workspaceId, channelId, limit);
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
      });

      res.status(201).json({ data: sent });
    } catch (err) {
      next(err);
    }
  }
}

export const chatController = new ChatController();
