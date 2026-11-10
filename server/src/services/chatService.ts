import crypto from 'crypto';
import { db, ChatChannelRecord, ChatMessageRecord } from '../database/repository.js';
import { realtimeService } from './realtimeService.js';
import { NotFoundError, BadRequestError } from '../utils/problemDetails.js';

export class ChatService {
  public async listChannels(workspaceId: string): Promise<ChatChannelRecord[]> {
    return db.chatChannels.filter((c) => c.workspaceId === workspaceId);
  }

  public async createChannel(params: {
    workspaceId: string;
    createdBy: string;
    name: string;
    topic?: string;
    isPrivate?: boolean;
  }): Promise<ChatChannelRecord> {
    const cleanName = params.name.toLowerCase().replace(/[^a-z0-9-_]/g, '-');
    const existing = db.chatChannels.find(
      (c) => c.workspaceId === params.workspaceId && c.name === cleanName
    );

    if (existing) {
      throw new BadRequestError(`Channel #${cleanName} already exists in this workspace.`);
    }

    const channel: ChatChannelRecord = {
      id: `ch-${crypto.randomUUID().slice(0, 8)}`,
      workspaceId: params.workspaceId,
      name: cleanName,
      topic: params.topic,
      isPrivate: params.isPrivate ?? false,
      createdBy: params.createdBy,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.chatChannels.push(channel);
    return channel;
  }

  public async listMessages(
    workspaceId: string,
    channelId: string,
    limit = 50
  ): Promise<ChatMessageRecord[]> {
    const channel = db.chatChannels.find((c) => c.id === channelId && c.workspaceId === workspaceId);
    if (!channel) {
      throw new NotFoundError(`Channel ${channelId} not found.`);
    }

    return db.chatMessages
      .filter((m) => m.channelId === channelId && m.workspaceId === workspaceId)
      .slice(-limit);
  }

  public async sendMessage(params: {
    workspaceId: string;
    channelId: string;
    authorId: string;
    authorName?: string;
    authorAvatar?: string;
    message: string;
    attachments?: Record<string, unknown>[];
  }): Promise<ChatMessageRecord> {
    const channel = db.chatChannels.find(
      (c) => c.id === params.channelId && c.workspaceId === params.workspaceId
    );
    if (!channel) {
      throw new NotFoundError(`Channel ${params.channelId} not found.`);
    }

    const chatMessage: ChatMessageRecord = {
      id: crypto.randomUUID(),
      channelId: params.channelId,
      workspaceId: params.workspaceId,
      authorId: params.authorId,
      authorName: params.authorName || 'Teammate',
      authorAvatar: params.authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
      message: params.message,
      attachments: params.attachments || [],
      isEdited: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.chatMessages.push(chatMessage);

    // Broadcast across chat channel and workspace
    const channelName = realtimeService.getChatChannel(params.channelId);
    await realtimeService.broadcast(channelName, 'message:new', {
      message: chatMessage,
      channelId: params.channelId,
    });

    return chatMessage;
  }
}

export const chatService = new ChatService();
