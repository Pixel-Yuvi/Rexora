import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app/createApp.js';
import { env } from '../config/env.js';

describe('Rexora Product MCP JSON-RPC Endpoint (/api/v1/mcp)', () => {
  const app = createApp();
  const workspaceA = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  const makeToken = (userId: string, email: string) =>
    jwt.sign({ sub: userId, email }, env.SUPABASE_JWT_SECRET);

  const editorToken = makeToken('33333333-3333-3333-3333-333333333333', 'marcus@rexora.io');
  const viewerToken = makeToken('44444444-4444-4444-4444-444444444444', 'priya@rexora.io');

  it('rejects unauthenticated callers with 401', async () => {
    const res = await request(app)
      .post('/api/v1/mcp')
      .set('X-Workspace-ID', workspaceA)
      .send({ jsonrpc: '2.0', id: 1, method: 'tools/list' });

    expect(res.status).toBe(401);
  });

  it('initializes, lists tools, and executes workspace-scoped analytics & post reads', async () => {
    const initRes = await request(app)
      .post('/api/v1/mcp')
      .set('Authorization', `Bearer ${editorToken}`)
      .set('X-Workspace-ID', workspaceA)
      .send({ jsonrpc: '2.0', id: 1, method: 'initialize' });

    expect(initRes.status).toBe(200);
    expect(initRes.body.result.serverInfo.name).toBe('rexora-product-mcp');

    const toolsRes = await request(app)
      .post('/api/v1/mcp')
      .set('Authorization', `Bearer ${editorToken}`)
      .set('X-Workspace-ID', workspaceA)
      .send({ jsonrpc: '2.0', id: 2, method: 'tools/list' });

    expect(toolsRes.status).toBe(200);
    const names = toolsRes.body.result.tools.map((t: { name: string }) => t.name);
    expect(names).toEqual(
      expect.arrayContaining([
        'list_posts',
        'create_draft_post',
        'list_channels',
        'get_analytics_summary',
        'list_media',
      ]),
    );

    const analyticsRes = await request(app)
      .post('/api/v1/mcp')
      .set('Authorization', `Bearer ${editorToken}`)
      .set('X-Workspace-ID', workspaceA)
      .send({
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: { name: 'get_analytics_summary', arguments: {} },
      });

    expect(analyticsRes.status).toBe(200);
    const summary = JSON.parse(analyticsRes.body.result.content[0].text);
    expect(summary).toHaveProperty('totalReach');
    expect(summary).toHaveProperty('provenance');
  });

  it('enforces RBAC so viewers cannot create drafts via MCP while editors can', async () => {
    const viewerAttempt = await request(app)
      .post('/api/v1/mcp')
      .set('Authorization', `Bearer ${viewerToken}`)
      .set('X-Workspace-ID', workspaceA)
      .send({
        jsonrpc: '2.0',
        id: 10,
        method: 'tools/call',
        params: {
          name: 'create_draft_post',
          arguments: { content: 'Unauthorized viewer draft via MCP' },
        },
      });

    expect(viewerAttempt.status).toBe(403);

    const editorAttempt = await request(app)
      .post('/api/v1/mcp')
      .set('Authorization', `Bearer ${editorToken}`)
      .set('X-Workspace-ID', workspaceA)
      .send({
        jsonrpc: '2.0',
        id: 11,
        method: 'tools/call',
        params: {
          name: 'create_draft_post',
          arguments: {
            title: 'MCP Automated Draft',
            content: 'Draft created securely through Rexora Product MCP endpoint.',
            targetPlatforms: ['youtube'],
          },
        },
      });

    expect(editorAttempt.status).toBe(200);
    const created = JSON.parse(editorAttempt.body.result.content[0].text);
    expect(created.status).toBe('DRAFT');
    expect(created.workspaceId).toBe(workspaceA);
  });
});
