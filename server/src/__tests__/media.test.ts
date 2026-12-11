import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app/createApp.js';
import { env } from '../config/env.js';

describe('Media Upload Authorization & MIME Validation', () => {
  const app = createApp();
  const workspaceId = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  const foreignWorkspaceId = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
  const ownerToken = jwt.sign(
    { sub: '11111111-1111-1111-1111-111111111111', email: 'owner@example.com' },
    env.SUPABASE_JWT_SECRET,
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

  it('SEC-04: Rejects confirmUpload with directory traversal sequences', async () => {
    const res = await request(app)
      .post('/api/v1/media/confirm')
      .set('Authorization', `Bearer ${ownerToken}`)
      .set('X-Workspace-ID', workspaceId)
      .send({
        storagePath: `workspaces/${workspaceId}/../../etc/passwd`,
        fileName: 'hack.jpg',
        mimeType: 'image/jpeg',
        fileSizeBytes: 1024,
      });

    expect(res.status).toBe(400);
    expect(res.headers['content-type']).toContain('application/problem+json');
    expect(res.body.detail).toContain('Directory traversal sequences are disallowed');
  });

  it('SEC-04: Rejects confirmUpload for storage path outside authorized workspace namespace', async () => {
    const res = await request(app)
      .post('/api/v1/media/confirm')
      .set('Authorization', `Bearer ${ownerToken}`)
      .set('X-Workspace-ID', workspaceId)
      .send({
        storagePath: `workspaces/${foreignWorkspaceId}/root/asset-123.jpg`, // foreign workspace path
        fileName: 'stolen.jpg',
        mimeType: 'image/jpeg',
        fileSizeBytes: 1024,
      });

    expect(res.status).toBe(403);
    expect(res.headers['content-type']).toContain('application/problem+json');
    expect(res.body.detail).toContain('authorized workspace namespace');
  });

  it('SEC-04: Accepts confirmUpload for valid workspace namespace storage path', async () => {
    const res = await request(app)
      .post('/api/v1/media/confirm')
      .set('Authorization', `Bearer ${ownerToken}`)
      .set('X-Workspace-ID', workspaceId)
      .send({
        storagePath: `workspaces/${workspaceId}/root/valid-asset-999.jpg`,
        fileName: 'valid.jpg',
        mimeType: 'image/jpeg',
        fileSizeBytes: 2048,
      });

    expect(res.status).toBe(201);
    expect(res.body.data.storagePath).toBe(`workspaces/${workspaceId}/root/valid-asset-999.jpg`);
  });
});
