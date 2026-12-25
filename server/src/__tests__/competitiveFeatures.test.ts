import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app/createApp.js';
import { env } from '../config/env.js';
import { connectorRegistry } from '../integrations/core/connectorRegistry.js';
import { ALL_SOCIAL_PLATFORMS } from '../integrations/core/providerInterface.js';
import { parseCsvMatrix } from '../services/bulkScheduleService.js';

describe('Competitive Features & 7-Platform Connector Matrix', () => {
  const app = createApp();
  const workspaceId = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  const ownerToken = jwt.sign(
    {
      sub: '11111111-1111-1111-1111-111111111111',
      email: 'owner@example.com',
      type: 'access',
      aud: 'authenticated',
      iss: 'rexora-api',
    },
    env.SUPABASE_JWT_SECRET,
  );

  it('registers all 7 social connectors, wires YouTube real transport, and keeps 501 guard on the remaining 6', async () => {
    const prev = process.env.REXORA_ALLOW_SIMULATED_PROVIDER;
    const prevClientId = process.env.GOOGLE_CLIENT_ID;
    delete process.env.REXORA_ALLOW_SIMULATED_PROVIDER;
    process.env.GOOGLE_CLIENT_ID = 'test-google-client-id';

    try {
      const registered = connectorRegistry.getAll().map((c) => c.platform);
      for (const platform of ALL_SOCIAL_PLATFORMS) {
        expect(registered).toContain(platform);
        const connector = connectorRegistry.get(platform);
        const authUrl = connector.getAuthorizationUrl(
          'state-123',
          'http://localhost:5173/auth/callback',
          'challenge-abc',
        );
        expect(authUrl).toContain('state=state-123');

        if (platform === 'youtube') {
          await expect(
            connector.publishPost(
              { platformAccountId: 'acct-1', accessToken: '' },
              {
                postId: 'p-1',
                workspaceId,
                content: 'Guard test post',
                title: 'Guard test',
              },
            ),
          ).rejects.toMatchObject({
            code: 'TOKEN_EXPIRED',
            statusCode: 401,
          });
        } else {
          await expect(
            connector.publishPost(
              { platformAccountId: 'acct-1', accessToken: 'tok-1' },
              {
                postId: 'p-1',
                workspaceId,
                content: 'Guard test post',
                title: 'Guard test',
              },
            ),
          ).rejects.toMatchObject({
            code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
            statusCode: 501,
          });
        }
      }
    } finally {
      if (prev !== undefined) process.env.REXORA_ALLOW_SIMULATED_PROVIDER = prev;
      if (prevClientId === undefined) delete process.env.GOOGLE_CLIENT_ID;
      else process.env.GOOGLE_CLIENT_ID = prevClientId;
    }
  });

  it('validates platform-specific limits accurately (X 280 chars, TikTok media, Twitch title)', () => {
    const xVal = connectorRegistry.get('x').validatePayload({ content: 'a'.repeat(300) });
    expect(xVal.valid).toBe(false);
    expect(xVal.errors[0]).toContain('280');

    const ttVal = connectorRegistry.get('tiktok').validatePayload({ content: 'No media' });
    expect(ttVal.valid).toBe(false);

    const twVal = connectorRegistry.get('twitch').validatePayload({
      content: 'a'.repeat(160),
      title: 'a'.repeat(160),
    });
    expect(twVal.valid).toBe(false);
    expect(twVal.errors[0]).toContain('140');
  });

  it('GET /api/v1/social/platforms returns all 7 platforms without exposing secret values', async () => {
    const res = await request(app).get('/api/v1/social/platforms');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(7);
    const bodyText = JSON.stringify(res.body);
    expect(bodyText).not.toContain('CLIENT_SECRET=');
    const yt = res.body.data.find((p: { platform: string }) => p.platform === 'youtube');
    const others = res.body.data.filter((p: { platform: string }) => p.platform !== 'youtube');
    expect(yt.transportImplemented).toBe(true);
    expect(others.every((p: { transportImplemented: boolean }) => p.transportImplemented === false)).toBe(
      true,
    );
  });

  it('GET /api/v1/posts/capability-matrix returns limits for all 7 platforms', async () => {
    const res = await request(app).get('/api/v1/posts/capability-matrix');
    expect(res.status).toBe(200);
    expect(res.body.data.x.maxCaptionLength).toBe(280);
    expect(res.body.data.linkedin.maxCaptionLength).toBe(3000);
    expect(res.body.data.twitch.maxCaptionLength).toBe(140);
  });

  it('parses RFC-4180 CSV with quoted commas and escaped quotes', () => {
    const rows = parseCsvMatrix('title,content,targetPlatforms\n"Launch, v2","Say ""hi""!",x|linkedin');
    expect(rows).toHaveLength(2);
    expect(rows[1][0]).toBe('Launch, v2');
    expect(rows[1][1]).toBe('Say "hi"!');
  });

  it('POST /api/v1/posts/bulk-import creates valid rows and reports invalid rows cleanly', async () => {
    const csv = [
      'title,content,targetPlatforms,tags',
      'Launch X,"Shipping Rexora multi-platform scheduler today!",x|linkedin,launch|rexora',
      `Too Long X,"${'z'.repeat(300)}",x,overflow`,
      'Bad Plat,"Hello valid content",myspace,bad',
    ].join('\n');

    const res = await request(app)
      .post('/api/v1/posts/bulk-import')
      .set('Authorization', `Bearer ${ownerToken}`)
      .set('X-Workspace-ID', workspaceId)
      .send({ csv });

    expect(res.status).toBe(200);
    expect(res.body.data.totalRows).toBe(3);
    expect(res.body.data.createdCount).toBe(1);
    expect(res.body.data.failedCount).toBe(2);
    expect(res.body.data.errors[0].row).toBe(3);
    expect(res.body.data.errors[1].row).toBe(4);
  });

  it('POST /api/v1/posts/auto-slot suggests conflict-free Asia/Kolkata posting slots', async () => {
    const res = await request(app)
      .post('/api/v1/posts/auto-slot')
      .set('Authorization', `Bearer ${ownerToken}`)
      .set('X-Workspace-ID', workspaceId)
      .send({
        targetPlatforms: ['youtube', 'instagram', 'tiktok'],
        count: 4,
        timezone: 'Asia/Kolkata',
      });

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(4);
    expect(res.body.data[0].timezone).toBe('Asia/Kolkata');
    const uniqueHours = new Set(
      res.body.data.map((s: { scheduledAtUtc: string }) => s.scheduledAtUtc),
    );
    expect(uniqueHours.size).toBe(4);
  });
});
