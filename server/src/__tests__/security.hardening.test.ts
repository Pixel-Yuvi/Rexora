import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app/createApp.js';
import { env } from '../config/env.js';
import { db } from '../database/repository.js';
import { invitationService } from '../services/invitationService.js';
import { chatService } from '../services/chatService.js';

describe('Security Hardening & API Completeness Suite (SEC-04..SEC-11)', () => {
  const app = createApp();
  const workspaceA = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  const workspaceB = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';

  const makeToken = (userId: string, email: string) =>
    jwt.sign({ sub: userId, email }, env.SUPABASE_JWT_SECRET);

  const ownerAToken = makeToken('11111111-1111-1111-1111-111111111111', 'yuvraj@rexora.io');
  const ownerBToken = makeToken('22222222-2222-2222-2222-222222222222', 'elena@rexora.io');
  const editorAToken = makeToken('33333333-3333-3333-3333-333333333333', 'marcus@rexora.io');

  it('SEC-04: Blocks cross-workspace social account token refresh (owner of B refreshing account in A)', async () => {
    const res = await request(app)
      .post('/api/v1/social/accounts/sa-yt-1/refresh')
      .set('Authorization', `Bearer ${ownerAToken}`)
      .set('X-Workspace-ID', workspaceB);

    expect(res.status).toBe(403);
    expect(res.headers['content-type']).toContain('application/problem+json');
  });

  it('SEC-05: Rejects invitation acceptance when authenticated user email does not match invitee email', async () => {
    const { inviteToken } = await invitationService.createInvitation({
      workspaceId: workspaceA,
      invitedBy: '11111111-1111-1111-1111-111111111111',
      email: 'intended.hire@rexora.io',
      role: 'editor',
    });

    const wrongUserToken = makeToken('55555555-5555-5555-5555-555555555555', 'attacker@evil.io');
    const res = await request(app)
      .post('/api/v1/invitations/accept')
      .set('Authorization', `Bearer ${wrongUserToken}`)
      .send({ token: inviteToken });

    expect(res.status).toBe(403);
    expect(res.body.detail).toContain('Invitation email does not match');
  });

  it('SEC-06: Blocks non-members from listing or reading a private chat channel', async () => {
    const privateChannel = await chatService.createChannel({
      workspaceId: workspaceA,
      createdBy: '11111111-1111-1111-1111-111111111111',
      name: 'exec-vault-sec06',
      isPrivate: true,
    });

    const listRes = await request(app)
      .get('/api/v1/chat/channels')
      .set('Authorization', `Bearer ${editorAToken}`)
      .set('X-Workspace-ID', workspaceA);

    expect(listRes.status).toBe(200);
    expect(listRes.body.data.some((c: { id: string }) => c.id === privateChannel.id)).toBe(false);

    const msgRes = await request(app)
      .get(`/api/v1/chat/channels/${privateChannel.id}/messages`)
      .set('Authorization', `Bearer ${editorAToken}`)
      .set('X-Workspace-ID', workspaceA);

    expect(msgRes.status).toBe(403);
  });

  it('SEC-07: Scopes invitation revocation strictly to the invitation workspace', async () => {
    const { invitation } = await invitationService.createInvitation({
      workspaceId: workspaceB,
      invitedBy: '22222222-2222-2222-2222-222222222222',
      email: 'client.b@rexora.io',
      role: 'viewer',
    });

    // ownerAToken is owner in A, NOT a member of B — sending X-Workspace-ID: A must still fail!
    const res = await request(app)
      .delete(`/api/v1/invitations/${invitation.id}`)
      .set('Authorization', `Bearer ${ownerAToken}`)
      .set('X-Workspace-ID', workspaceA);

    expect(res.status).toBe(403);

    // Owner of B can revoke cleanly
    const okRes = await request(app)
      .delete(`/api/v1/invitations/${invitation.id}`)
      .set('Authorization', `Bearer ${ownerBToken}`)
      .set('X-Workspace-ID', workspaceB);

    expect(okRes.status).toBe(204);
  });

  it('SEC-11: Returns real member emails and allows admins to update workspace settings & roles', async () => {
    const membersRes = await request(app)
      .get(`/api/v1/workspaces/${workspaceA}/members`)
      .set('Authorization', `Bearer ${ownerAToken}`)
      .set('X-Workspace-ID', workspaceA);

    expect(membersRes.status).toBe(200);
    expect(membersRes.body.data.some((m: { email: string }) => m.email === 'elena@rexora.io')).toBe(true);

    const roleRes = await request(app)
      .patch(`/api/v1/workspaces/${workspaceA}/members/m4`)
      .set('Authorization', `Bearer ${ownerAToken}`)
      .set('X-Workspace-ID', workspaceA)
      .send({ role: 'analyst' });

    expect(roleRes.status).toBe(200);
    expect(roleRes.body.data.role).toBe('analyst');

    // Restore fixture state
    await request(app)
      .patch(`/api/v1/workspaces/${workspaceA}/members/m4`)
      .set('Authorization', `Bearer ${ownerAToken}`)
      .set('X-Workspace-ID', workspaceA)
      .send({ role: 'viewer' });

    const settingsRes = await request(app)
      .patch(`/api/v1/workspaces/${workspaceA}/settings`)
      .set('Authorization', `Bearer ${ownerAToken}`)
      .set('X-Workspace-ID', workspaceA)
      .send({ requireApproval: true, defaultTimezone: 'America/Los_Angeles' });

    expect(settingsRes.status).toBe(200);
    expect(settingsRes.body.data.defaultTimezone).toBe('America/Los_Angeles');
  });

  it('Provides AI Content Assist respecting capability matrix limits and workspace voice', async () => {
    const res = await request(app)
      .post('/api/v1/ai/assist')
      .set('Authorization', `Bearer ${editorAToken}`)
      .set('X-Workspace-ID', workspaceA)
      .send({
        mode: 'adapt_platforms',
        topicOrDraft: 'Launching Rexora Creative Studio with automated social scheduling across teams.',
        targetPlatforms: ['youtube', 'instagram'],
        tone: 'launch',
      });

    expect(res.status).toBe(200);
    expect(res.body.data.adaptations).toHaveLength(2);
    expect(res.body.data.hooks.length).toBeGreaterThanOrEqual(3);
    expect(res.body.data.provenance).toBe('sandbox_heuristic');
  });

  it('Enforces workspace requireApproval policy when editor creates SCHEDULED post', async () => {
    const settings = db.workspaceSettings.find((s) => s.workspaceId === workspaceA);
    if (settings) settings.requireApproval = true;

    const res = await request(app)
      .post('/api/v1/posts')
      .set('Authorization', `Bearer ${editorAToken}`)
      .set('X-Workspace-ID', workspaceA)
      .send({
        title: 'Direct Schedule Attempt While Approval Enabled',
        content: 'Testing workflow gate enforcement for agency workspace.',
        status: 'SCHEDULED',
        scheduledAt: new Date(Date.now() + 7200000).toISOString(),
        targetPlatforms: ['instagram'],
      });

    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('PENDING_APPROVAL');
  });

  it('Reports honest sandbox provenance on analytics summary and /api/ready endpoints', async () => {
    const readyRes = await request(app).get('/api/ready');
    expect(readyRes.status).toBe(200);
    expect(readyRes.body.mode).toBe('in-memory-sandbox');

    const analyticsRes = await request(app)
      .get('/api/v1/analytics/summary')
      .set('Authorization', `Bearer ${ownerAToken}`)
      .set('X-Workspace-ID', workspaceA);

    expect(analyticsRes.status).toBe(200);
    expect(['sandbox_demo', 'live_synced']).toContain(analyticsRes.body.data.provenance);
  });

  it('FREE-AI-01: Serves keyless no-login free AI drafting with validation bounds', async () => {
    const badRes = await request(app)
      .post('/api/v1/ai/free-agent')
      .send({ prompt: 'x' });
    expect(badRes.status).toBe(400);

    const okRes = await request(app)
      .post('/api/v1/ai/free-agent')
      .send({
        prompt: 'Write a launch hook for FFmpeg auto clipping',
        tone: 'launch',
        contextCaption: 'Cut 60s reels cleanly in your browser.',
      });

    expect(okRes.status).toBe(200);
    expect(typeof okRes.body.data.reply).toBe('string');
    expect(okRes.body.data.reply.length).toBeGreaterThan(10);
    expect(okRes.body.data.provenance).toBe('free_agent_fallback');

    // Enforce strict max length (1000 chars) & unified security headers on API responses
    const tooLong = await request(app)
      .post('/api/v1/ai/free-agent')
      .send({ prompt: 'a'.repeat(1005) });
    expect(tooLong.status).toBe(400);
    expect(tooLong.headers['x-frame-options']).toBe('DENY');
    expect(tooLong.headers['x-content-type-options']).toBe('nosniff');
    expect(tooLong.headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(tooLong.headers['strict-transport-security']).toContain('max-age=31536000');

    // Enforce freeAiRateLimiter (10 requests per window -> 429 FREE_AI_RATE_LIMIT_EXCEEDED)
    const freshApp = createApp();
    let gotRateLimited = false;
    for (let i = 0; i < 12; i++) {
      const burstRes = await request(freshApp)
        .post('/api/v1/ai/free-agent')
        .send({ prompt: `Burst quota check #${i}` });
      if (burstRes.status === 429) {
        gotRateLimited = true;
        expect(burstRes.body.code).toBe('FREE_AI_RATE_LIMIT_EXCEEDED');
        break;
      }
    }
    expect(gotRateLimited).toBe(true);
  });
});
