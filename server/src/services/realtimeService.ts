import { getSupabaseAdmin } from '../integrations/supabase.js';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export interface RealtimeEventPayload {
  event: string;
  channel: string;
  data: Record<string, unknown>;
  timestamp: string;
}

export class RealtimeService {
  /**
   * Broadcasts a real-time event to connected Supabase WebSocket clients.
   * Format: workspace:<workspaceId>, post:<postId>, chat:<channelId>
   */
  public async broadcast(
    channelName: string,
    event: string,
    data: Record<string, unknown>,
  ): Promise<void> {
    const timestamp = new Date().toISOString();

    logger.info('Broadcasting Realtime event', {
      channel: channelName,
      event,
      timestamp,
    });

    if (!env.SUPABASE_URL.includes('mock-supabase')) {
      try {
        const client = getSupabaseAdmin();
        const channel = client.channel(channelName);
        await channel.send({
          type: 'broadcast',
          event,
          payload: {
            ...data,
            _broadcastAt: timestamp,
          },
        });
      } catch (err) {
        logger.warn('Failed to dispatch Supabase Realtime broadcast', {
          err,
          channel: channelName,
        });
      }
    }
  }

  public getWorkspaceChannel(workspaceId: string): string {
    return `workspace:${workspaceId}`;
  }

  public getPostChannel(postId: string): string {
    return `post:${postId}`;
  }

  public getChatChannel(channelId: string): string {
    return `chat:${channelId}`;
  }
}

export const realtimeService = new RealtimeService();
