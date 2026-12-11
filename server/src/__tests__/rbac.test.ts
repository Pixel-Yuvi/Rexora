import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app/createApp.js';
import { env } from '../config/env.js';

describe('RBAC & Multi-Tenant Workspace Guard Verification', () => {
  const app = createApp();
  const workspaceA = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  const workspaceB = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';

  const makeToken = (userId: string) =>
    jwt.sign({ sub: userId, email: `${userId}@rexora.io` }, env.SUPABASE_JWT_SECRET);

  const ownerA = makeToken('11111111-1111-1111-1111-111111111111'); // owner in A, NOT member in B
  const viewerA = makeToken('44444444-4444-4444-4444-444444444444'); // viewer in A
  const outsideUser = makeToken('55555555-5555-5555-5555-555555555555');

  it('Allows viewer to read posts (200 OK)', async () => {
    const res = await request(app)
      .get('/api/v1/posts')
      .set('Authorization', `Bearer ${viewerA}`)
      .set('X-Workspace-ID', workspaceA);

    expect(res.status).toBe(200);
    expect(res.body.data).toBeDefined();
  });

  it('Blocks viewer from creating posts with 403 Forbidden', async () => {
    const res = await request(app)
      .post('/api/v1/posts')
      .set('Authorization', `Bearer ${viewerA}`)
      .set('X-Workspace-ID', workspaceA)
      .send({
        title: 'Unauthorized Post Attempt',
        content: 'This should be blocked by RBAC guard',
        targetPlatforms: ['youtube'],
      });

    expect(res.status).toBe(403);
    expect(res.headers['content-type']).toContain('application/problem+json');
    expect(res.body.status).toBe(403);
    expect(res.body.title).toBe('Forbidden');
    expect(res.body.detail).toContain(
      "Insufficient permissions. Action requires one of: [owner, admin, editor], but your role is 'viewer'",
    );
  });

  it('Allows owner to create post (201 Created)', async () => {
    const res = await request(app)
      .post('/api/v1/posts')
      .set('Authorization', `Bearer ${ownerA}`)
      .set('X-Workspace-ID', workspaceA)
      .send({
        title: 'New Valid Campaign',
        content: 'Content authorized by owner role',
        targetPlatforms: ['youtube'],
      });

    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe('New Valid Campaign');
  });

  it('Blocks outside user with 403 Forbidden', async () => {
    const res = await request(app)
      .get('/api/v1/posts')
      .set('Authorization', `Bearer ${outsideUser}`)
      .set('X-Workspace-ID', workspaceA);

    expect(res.status).toBe(403);
    expect(res.body.detail).toContain('not a registered member of this workspace');
  });

  it('SEC-02: Blocks cross-tenant invitation tampering (Header A vs Body B)', async () => {
    const res = await request(app)
      .post('/api/v1/invitations')
      .set('Authorization', `Bearer ${ownerA}`)
      .set('X-Workspace-ID', workspaceA)
      .send({
        workspaceId: workspaceB, // attempting takeover of Workspace B!
        email: 'attacker@rexora.io',
        role: 'admin',
      });

    expect(res.status).toBe(403);
    expect(res.headers['content-type']).toContain('application/problem+json');
    expect(res.body.detail).toContain('Workspace identifier mismatch');
  });

  it('SEC-03: Blocks BOLA workspace route inspection when route param id is foreign', async () => {
    // ownerA tries to inspect workspaceB details by passing header X-Workspace-ID: workspaceA
    const res = await request(app)
      .get(`/api/v1/workspaces/${workspaceB}`)
      .set('Authorization', `Bearer ${ownerA}`)
      .set('X-Workspace-ID', workspaceA);

    expect(res.status).toBe(403);
    expect(res.headers['content-type']).toContain('application/problem+json');
    expect(res.body.detail).toContain('not a registered member of this workspace');
  });
});
