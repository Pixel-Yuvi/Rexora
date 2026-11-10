import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app/createApp.js';
import { env } from '../config/env.js';

describe('Media Upload Authorization & MIME Validation', () => {
  const app = createApp();
  const workspaceId = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  const ownerToken = jwt.sign(
    { sub: '11111111-1111-1111-1111-111111111111', email: 'yuvraj@rexora.io' },
    env.SUPABASE_JWT_SECRET
  );

  it('Generates presigned upload URL for valid image/jpeg', async () => {
    const res = await request(app)
      .post('/api/v1/media/upload-url')
      .set('Authorization', `Bearer ${ownerToken}`)
      .set('X-Workspace-ID', workspaceId)
      .send({
        fileName: 'banner.jpg',
        mimeType: 'image/jpeg',
        fileSizeBytes: 2048576, // ~2MB
      });

    expect(res.status).toBe(200);
    expect(res.body.uploadUrl).toBeDefined();
    expect(res.body.storagePath).toContain(`workspaces/${workspaceId}`);
    expect(res.body.expiresInSeconds).toBe(300);
  });

  it('Rejects unsupported executable MIME types with 400 Problem Details', async () => {
    const res = await request(app)
      .post('/api/v1/media/upload-url')
      .set('Authorization', `Bearer ${ownerToken}`)
      .set('X-Workspace-ID', workspaceId)
      .send({
        fileName: 'malicious.exe',
        mimeType: 'application/x-msdownload',
        fileSizeBytes: 1024,
      });

    expect(res.status).toBe(400);
    expect(res.headers['content-type']).toContain('application/problem+json');
    expect(res.body.detail).toContain('Unsupported media type');
  });

  it('Rejects files exceeding size limit (>50MB image)', async () => {
    const res = await request(app)
      .post('/api/v1/media/upload-url')
      .set('Authorization', `Bearer ${ownerToken}`)
      .set('X-Workspace-ID', workspaceId)
      .send({
        fileName: 'huge.png',
        mimeType: 'image/png',
        fileSizeBytes: 60 * 1024 * 1024, // 60MB
      });

    expect(res.status).toBe(400);
    expect(res.body.detail).toContain('File size exceeds limit for images');
  });
});
