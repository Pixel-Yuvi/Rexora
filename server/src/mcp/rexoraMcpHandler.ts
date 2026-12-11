import { z } from 'zod';
import { postService } from '../services/postService.js';
import { socialAccountService } from '../services/socialAccountService.js';
import { analyticsService } from '../services/analyticsService.js';
import { mediaService } from '../services/mediaService.js';
import { WorkspaceRole, resolveMemberPermissions } from '../types/auth.js';
import { ForbiddenError } from '../utils/problemDetails.js';

export interface McpExecutionContext {
  workspaceId: string;
  userId: string;
  role: WorkspaceRole;
  accessToken?: string;
}

const jsonRpcRequestSchema = z.object({
  jsonrpc: z.literal('2.0'),
  id: z.union([z.string(), z.number(), z.null()]).optional(),
  method: z.string().min(1),
  params: z.record(z.string(), z.unknown()).optional(),
});

const listPostsArgsSchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).optional(),
  status: z.string().trim().max(64).optional(),
  platform: z.string().trim().max(32).optional(),
});

const createDraftSchema = z.object({
  title: z.string().trim().min(3).max(160).optional(),
  content: z.string().trim().min(3).max(5000),
  targetPlatforms: z
    .array(z.enum(['youtube', 'instagram', 'facebook']))
    .min(1)
    .max(3)
    .optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(10).optional(),
});

export const REXORA_MCP_TOOLS = [
  {
    name: 'list_posts',
    description:
      'List posts inside the authorized Rexora workspace filtered by status or platform.',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number', minimum: 1, maximum: 50 },
        status: { type: 'string' },
        platform: { type: 'string' },
      },
    },
  },
  {
    name: 'create_draft_post',
    description:
      'Create a new DRAFT post in the authorized workspace (requires owner, admin, or editor role).',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        content: { type: 'string' },
        targetPlatforms: { type: 'array', items: { type: 'string' } },
        tags: { type: 'array', items: { type: 'string' } },
      },
      required: ['content'],
    },
  },
  {
    name: 'list_channels',
    description: 'List connected social accounts (YouTube, Instagram, Facebook) for the workspace.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'get_analytics_summary',
    description: 'Retrieve workspace analytics summary & provenance (live_synced or unconnected).',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'list_media',
    description: 'List media assets stored in the workspace Media Vault.',
    inputSchema: { type: 'object', properties: {} },
  },
] as const;

function rpcResult(id: string | number | null | undefined, result: unknown) {
  return { jsonrpc: '2.0' as const, id: id ?? null, result };
}

function rpcError(id: string | number | null | undefined, code: number, message: string) {
  return { jsonrpc: '2.0' as const, id: id ?? null, error: { code, message } };
}

export async function handleRexoraMcpRequest(rawBody: unknown, ctx: McpExecutionContext) {
  const parsed = jsonRpcRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return rpcError(null, -32600, 'Invalid JSON-RPC 2.0 MCP request');
  }

  const { id, method, params } = parsed.data;
  const perms = resolveMemberPermissions(ctx.role);

  if (method === 'initialize') {
    return rpcResult(id, {
      protocolVersion: '2024-11-05',
      capabilities: { tools: {} },
      serverInfo: {
        name: 'rexora-product-mcp',
        version: '1.0.0',
      },
      workspaceContext: {
        workspaceId: ctx.workspaceId,
        role: ctx.role,
      },
    });
  }

  if (method === 'tools/list') {
    return rpcResult(id, { tools: REXORA_MCP_TOOLS });
  }

  if (method !== 'tools/call') {
    return rpcError(id, -32601, `Unsupported MCP method '${method}'`);
  }

  const toolName = typeof params?.name === 'string' ? params.name : '';
  const args = (
    params?.arguments && typeof params.arguments === 'object' ? params.arguments : {}
  ) as Record<string, unknown>;

  let data: unknown;
  switch (toolName) {
    case 'list_posts': {
      const safeArgs = listPostsArgsSchema.safeParse(args);
      if (!safeArgs.success) {
        return rpcError(
          id,
          -32602,
          safeArgs.error.issues[0]?.message || 'Invalid list_posts arguments',
        );
      }
      data = await postService.listPosts(ctx.workspaceId, safeArgs.data, ctx.accessToken);
      break;
    }
    case 'create_draft_post': {
      if (!['owner', 'admin', 'editor'].includes(ctx.role)) {
        throw new ForbiddenError(
          `MCP tool 'create_draft_post' requires owner, admin, or editor role (got '${ctx.role}').`,
        );
      }
      const safeDraft = createDraftSchema.safeParse(args);
      if (!safeDraft.success) {
        return rpcError(
          id,
          -32602,
          safeDraft.error.issues[0]?.message || 'Invalid create_draft_post arguments',
        );
      }
      const draft = safeDraft.data;
      data = await postService.createPost(
        ctx.workspaceId,
        ctx.userId,
        {
          title: draft.title,
          content: draft.content,
          status: 'DRAFT',
          targetPlatforms: draft.targetPlatforms || ['youtube'],
          tags: draft.tags || [],
        },
        { accessToken: ctx.accessToken, actorRole: ctx.role },
      );
      break;
    }
    case 'list_channels': {
      const accounts = await socialAccountService.listAccounts(ctx.workspaceId, ctx.accessToken);
      data = accounts.map((a) => ({
        id: a.id,
        platform: a.platform,
        accountName: a.accountName,
        status: a.status,
        accountType: a.accountType,
      }));
      break;
    }
    case 'get_analytics_summary': {
      if (!perms.view_analytics) {
        throw new ForbiddenError(`MCP tool 'get_analytics_summary' requires analytics capability.`);
      }
      data = await analyticsService.getSummary(ctx.workspaceId, ctx.accessToken);
      break;
    }
    case 'list_media': {
      data = await mediaService.listMedia(ctx.workspaceId, ctx.accessToken);
      break;
    }
    default:
      return rpcError(id, -32602, `Unknown Rexora MCP tool '${toolName}'`);
  }

  return rpcResult(id, {
    content: [
      {
        type: 'text',
        text: JSON.stringify(data),
      },
    ],
  });
}
