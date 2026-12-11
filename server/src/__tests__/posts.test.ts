import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app/createApp.js';
import { env } from '../config/env.js';

describe('Posts CRUD, Zod Validation & Cursor Pagination', () => {
  const app = createApp();
  const workspaceId = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  const ownerToken = jwt.sign(
    { sub: '11111111-1111-1111-1111-111111111111', email: 'owner@example.com' },
    env.SUPABASE_JWT_SECRET,
  );

  it('Rejects invalid post payload with 400 Validation Problem Details', async () => {
    const res = await request(app)
      .post('/api/v1/posts')
      .set('Authorization', `Bearer ${ownerToken}`)
      .set('X-Workspace-ID', workspaceId)
      .send({
        title: 'AB', // too short (min 3)
        content: 'Hey', // too short (min 5)
        targetPlatforms: [], // min 1
      });

    expect(res.status).toBe(400);
    expect(res.headers['content-type']).toContain('application/problem+json');
    expect(res.body.title).toBe('Validation Failed');
    expect(Array.isArray(res.body.errors)).toBe(true);
  });

  it('Supports cursor-based keyset pagination on list posts', async () => {
    const res = await request(app)
      .get('/api/v1/posts?limit=1')
      .set('Authorization', `Bearer ${ownerToken}`)
      .set('X-Workspace-ID', workspaceId);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.hasMore).toBe(true);
    expect(res.body.nextCursor).toBeDefined();

    // Fetch page 2 using cursor
    const resPage2 = await request(app)
      .get(`/api/v1/posts?limit=1&cursor=${res.body.nextCursor}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .set('X-Workspace-ID', workspaceId);

    expect(resPage2.status).toBe(200);
    expect(resPage2.body.data.length).toBe(1);
    expect(resPage2.body.data[0].id).not.toBe(res.body.data[0].id);
  });

  it('Filters posts by status', async () => {
    const res = await request(app)
      .get('/api/v1/posts?status=PUBLISHED')
      .set('Authorization', `Bearer ${ownerToken}`)
      .set('X-Workspace-ID', workspaceId);

    expect(res.status).toBe(200);
    expect(res.body.data.every((p: { status: string }) => p.status === 'PUBLISHED')).toBe(true);
  });
});
