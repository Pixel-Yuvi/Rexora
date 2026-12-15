import { ChatChannelRecord, ChatMessageRecord, db } from '../database/repository.js';
import { getChatRepository } from '../database/persistentRepositories.js';
import { isSupabaseConfigured } from '../config/env.js';
import { realtimeService } from './realtimeService.js';
import { NotFoundError, BadRequestError, ForbiddenError } from '../utils/problemDetails.js';

export class ChatService {
  private canAccessChannel(channel: ChatChannelRecord, userId?: string): boolean {
    if (!channel.isPrivate) return true;
    if (!userId) return false;
    return channel.createdBy === userId || (channel.memberIds?.includes(userId) ?? false);
  }

  public async listChannels(
    workspaceId: string,
    userId?: string,
    accessToken?: string,
  ): Promise<ChatChannelRecord[]> {
    return getChatRepository().listChannels(workspaceId, userId, accessToken);
  }

  public async createChannel(params: {
    workspaceId: string;
    createdBy: string;
    name: string;
    topic?: string;
    isPrivate?: boolean;
    memberIds?: string[];
    accessToken?: string;
  }): Promise<ChatChannelRecord> {
    const cleanName = params.name.toLowerCase().replace(/[^a-z0-9-_]/g, '-');
    const existing = await getChatRepository().findChannelByName(
      params.workspaceId,
      cleanName,
      params.accessToken,
    );
    if (existing) {
      throw new BadRequestError(`Channel #${cleanName} already exists in this workspace.`);
    }

    let filteredMemberIds = params.memberIds;
    if ((params.isPrivate ?? false) && params.memberIds && !isSupabaseConfigured()) {
      const approvedMembers = new Set(
        db.members
          .filter(
            (m) =>
              m.workspaceId === params.workspaceId &&
              (m.status ?? 'approved') === 'approved',
          )
          .map((m) => m.userId),
      );
      filteredMemberIds = params.memberIds.filter(
        (id) => id === params.createdBy || approvedMembers.has(id),
      );
    }

    return getChatRepository().createChannel(
      {
        workspaceId: params.workspaceId,
        createdBy: params.createdBy,
        name: cleanName,
        topic: params.topic,
        isPrivate: params.isPrivate ?? false,
        memberIds: filteredMemberIds,
      },
      params.accessToken,
    );
  }

  public async listMessages(
    workspaceId: string,
    channelId: string,
    limit = 50,
    userId?: string,
    accessToken?: string,
  ): Promise<ChatMessageRecord[]> {
    const channel = await getChatRepository().getChannel(channelId, workspaceId, accessToken);
    if (!channel) {
      throw new NotFoundError(`Channel ${channelId} not found.`);
    }
    if (!this.canAccessChannel(channel, userId)) {
      throw new ForbiddenError('You are not a member of this private channel.');
    }

    return getChatRepository().listMessages(channelId, workspaceId, limit, accessToken);
  }

  public async sendMessage(params: {
    workspaceId: string;
    channelId: string;
    authorId: string;
    authorName?: string;
    authorAvatar?: string;
    message: string;
    attachments?: Record<string, unknown>[];
    accessToken?: string;
  }): Promise<ChatMessageRecord> {
    const repo = getChatRepository();
    const channel = await repo.getChannel(params.channelId, params.workspaceId, params.accessToken);
    if (!channel) {
      throw new NotFoundError(`Channel ${params.channelId} not found.`);
    }
    if (!this.canAccessChannel(channel, params.authorId)) {
      throw new ForbiddenError('You are not a member of this private channel.');
    }

    const chatMessage = await repo.createMessage(
      {
        channelId: params.channelId,
        workspaceId: params.workspaceId,
        authorId: params.authorId,
        authorName: params.authorName || 'Teammate',
        authorAvatar: params.authorAvatar,
        message: params.message,
        attachments: params.attachments || [],
      },
      params.accessToken,
    );

    const channelName = realtimeService.getChatChannel(params.channelId);
    await realtimeService.broadcast(channelName, 'message:new', {
      message: chatMessage,
      channelId: params.channelId,
    });

    return chatMessage;
  }
}

export const chatService = new ChatService();
