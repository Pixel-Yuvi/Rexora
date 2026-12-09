import fs from 'fs';
import path from 'path';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app/createApp.js';
import { env } from '../config/env.js';
import { db } from '../database/repository.js';
import {
  InMemoryMediaTestRepository,
  SupabaseWorkspaceRepository,
  setRepositoryOverrides,
} from '../database/persistentRepositories.js';
import { mediaService } from '../services/mediaService.js';
import * as supabaseMod from '../integrations/supabase.js';

describe('Phase C: Persistent Media Vault, Workspace Brand Voice & Member Removal Security', () => {
  const app = createApp();
  const workspaceA = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  const workspaceB = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';

  const makeToken = (userId: string, email: string) =>
    jwt.sign({ sub: userId, email }, env.SUPABASE_JWT_SECRET);

  const ownerAToken = makeToken('11111111-1111-1111-1111-111111111111', 'yuvraj@rexora.io');
  const adminAToken = makeToken('22222222-2222-2222-2222-222222222222', 'elena@rexora.io');
  const editorAToken = makeToken('33333333-3333-3333-3333-333333333333', 'marcus@rexora.io');
  const viewerAToken = makeToken('44444444-4444-4444-4444-444444444444', 'priya@rexora.io');

  afterEach(() => {
    setRepositoryOverrides(null);
    jest.restoreAllMocks();
  });

  describe('1. Persistent Media Vault & Tenant Isolation', () => {
    it('supports presigned upload, confirmation, listing, and deletion via injected MediaRepository', async () => {
      const mediaRepo = new InMemoryMediaTestRepository();
      setRepositoryOverrides({ mediaRepo });

      const urlRes = await request(app)
        .post('/api/v1/media/upload-url')
        .set('Authorization', `Bearer ${editorAToken}`)
        .set('X-Workspace-ID', workspaceA)
        .send({
          fileName: 'launch-reel.mp4',
          mimeType: 'video/mp4',
          fileSizeBytes: 2_500_000,
          folderId: 'reels',
        });

      expect(urlRes.status).toBe(200);
      const urlPayload = urlRes.body.data || urlRes.body;
      expect(urlPayload.storagePath).toContain(`workspaces/${workspaceA}/`);
      expect(urlPayload.uploadUrl).toBeDefined();

      const confirmRes = await request(app)
        .post('/api/v1/media/confirm')
        .set('Authorization', `Bearer ${editorAToken}`)
        .set('X-Workspace-ID', workspaceA)
        .send({
          storagePath: urlPayload.storagePath,
          fileName: 'launch-reel.mp4',
          mimeType: 'video/mp4',
          fileSizeBytes: 2_500_000,
          folderId: 'reels',
        });

      expect(confirmRes.status).toBe(201);
      const assetId = confirmRes.body.data.id as string;
      expect(assetId).toBeDefined();
      expect(confirmRes.body.data.workspaceId).toBe(workspaceA);

      const listRes = await request(app)
        .get('/api/v1/media')
        .set('Authorization', `Bearer ${viewerAToken}`)
        .set('X-Workspace-ID', workspaceA);

      expect(listRes.status).toBe(200);
      expect(listRes.body.data.some((m: { id: string }) => m.id === assetId)).toBe(true);

      // Viewer lacks manage_media capability -> 403 on DELETE
      const viewerDelete = await request(app)
        .delete(`/api/v1/media/${assetId}`)
        .set('Authorization', `Bearer ${viewerAToken}`)
        .set('X-Workspace-ID', workspaceA);
      expect(viewerDelete.status).toBe(403);

      // Foreign workspace owner cannot delete workspaceA's asset -> 403
      const ownerBId = 'bbbb1111-1111-1111-1111-111111111111';
      const ownerBToken = makeToken(ownerBId, 'ownerb-media@rexora.io');
      db.members.push({
        id: 'mb-owner-b-media',
        workspaceId: workspaceB,
        userId: ownerBId,
        role: 'owner',
        status: 'approved',
        createdAt: new Date().toISOString(),
      });

      const crossDelete = await request(app)
        .delete(`/api/v1/media/${assetId}`)
        .set('Authorization', `Bearer ${ownerBToken}`)
        .set('X-Workspace-ID', workspaceB);
      expect(crossDelete.status).toBe(403);

      // Uploader/Editor deletes own asset cleanly -> 204
      const deleteRes = await request(app)
        .delete(`/api/v1/media/${assetId}`)
        .set('Authorization', `Bearer ${editorAToken}`)
        .set('X-Workspace-ID', workspaceA);
      expect(deleteRes.status).toBe(204);

      const listAfter = await request(app)
        .get('/api/v1/media')
        .set('Authorization', `Bearer ${ownerAToken}`)
        .set('X-Workspace-ID', workspaceA);
      expect(listAfter.body.data.some((m: { id: string }) => m.id === assetId)).toBe(false);
    });

    it('fails closed in createPresignedUploadUrl when persistent store is required but Supabase storage errors', async () => {
      const origUrl = env.SUPABASE_URL;
      const origAnonKey = env.SUPABASE_ANON_KEY;

      (env as { SUPABASE_URL: string }).SUPABASE_URL = 'https://live-test.supabase.co';
      (env as { SUPABASE_ANON_KEY: string }).SUPABASE_ANON_KEY = 'live-test-anon-key';

      jest
        .spyOn(
          supabaseMod.supabaseStorage as unknown as { getAdminClient: () => unknown },
          'getAdminClient'
        )
        .mockReturnValue({
          storage: {
            from: () => ({
              createSignedUploadUrl: jest.fn().mockResolvedValue({
                data: null,
                error: { message: 'Bucket missing' },
              }),
            }),
          },
        });

      try {
        await expect(
          supabaseMod.supabaseStorage.createPresignedUploadUrl({
            workspaceId: workspaceA,
            fileName: 'clip.mp4',
            mimeType: 'video/mp4',
            fileSizeBytes: 1_024_000,
          })
        ).rejects.toThrow();
      } finally {
        (env as { SUPABASE_URL: string }).SUPABASE_URL = origUrl;
        (env as { SUPABASE_ANON_KEY: string }).SUPABASE_ANON_KEY = origAnonKey;
      }
    });
  });

  describe('2. Workspace Brand Voice & Member Removal Controls', () => {
    it('persists brandVoice on workspace settings PATCH and returns it on GET', async () => {
      const patchRes = await request(app)
        .patch(`/api/v1/workspaces/${workspaceA}/settings`)
        .set('Authorization', `Bearer ${ownerAToken}`)
        .set('X-Workspace-ID', workspaceA)
        .send({
          brandVoice: 'Bold technical storytelling with concrete benchmarks.',
          requireApproval: true,
        });

      expect(patchRes.status).toBe(200);
      expect(patchRes.body.data.brandVoice).toBe('Bold technical storytelling with concrete benchmarks.');

      const getRes = await request(app)
        .get(`/api/v1/workspaces/${workspaceA}/settings`)
        .set('Authorization', `Bearer ${viewerAToken}`)
        .set('X-Workspace-ID', workspaceA);

      expect(getRes.status).toBe(200);
      expect(getRes.body.data.brandVoice).toBe('Bold technical storytelling with concrete benchmarks.');
    });

    it('enforces sole-owner protection and RBAC on DELETE /workspaces/:id/members/:memberId', async () => {
      const tempUserId = '99999999-9999-4999-8999-999999999999';
      const tempMemberId = 'mb-temp-removable';
      db.members.push({
        id: tempMemberId,
        workspaceId: workspaceA,
        userId: tempUserId,
        role: 'editor',
        status: 'approved',
        createdAt: new Date().toISOString(),
      });

      // Editor cannot remove members -> 403
      const editorTry = await request(app)
        .delete(`/api/v1/workspaces/${workspaceA}/members/${tempMemberId}`)
        .set('Authorization', `Bearer ${editorAToken}`)
        .set('X-Workspace-ID', workspaceA);
      expect(editorTry.status).toBe(403);

      // Cannot remove sole owner -> 400 or 403
      const ownerMember = db.members.find(
        (m) => m.workspaceId === workspaceA && m.role === 'owner'
      );
      expect(ownerMember).toBeDefined();
      const removeOwnerTry = await request(app)
        .delete(`/api/v1/workspaces/${workspaceA}/members/${ownerMember!.id}`)
        .set('Authorization', `Bearer ${adminAToken}`)
        .set('X-Workspace-ID', workspaceA);
      expect([400, 403]).toContain(removeOwnerTry.status);

      // Admin/Owner can remove editor cleanly -> 204
      const removeRes = await request(app)
        .delete(`/api/v1/workspaces/${workspaceA}/members/${tempMemberId}`)
        .set('Authorization', `Bearer ${adminAToken}`)
        .set('X-Workspace-ID', workspaceA);
      expect([200, 204]).toContain(removeRes.status);
      expect(db.members.some((m) => m.id === tempMemberId)).toBe(false);
    });
  });

  describe('3. Live Supabase Signed URLs & DB-First Delete & Member Lookup Parity', () => {
    it('hydrates signed read URLs on listMedia and deletes DB row before removing Storage object', async () => {
      const origUrl = env.SUPABASE_URL;
      const origAnonKey = env.SUPABASE_ANON_KEY;
      (env as { SUPABASE_URL: string }).SUPABASE_URL = 'https://live-test.supabase.co';
      (env as { SUPABASE_ANON_KEY: string }).SUPABASE_ANON_KEY = 'live-test-anon-key';

      const mediaRepo = new InMemoryMediaTestRepository();
      setRepositoryOverrides({ mediaRepo });
      const created = await mediaRepo.create({
        workspaceId: workspaceA,
        storagePath: `workspaces/${workspaceA}/root/00000000-0000-0000-0000-000000000099.png`,
        publicUrl: `https://live-test.supabase.co/storage/v1/object/public/rexora-media/workspaces/${workspaceA}/root/00000000-0000-0000-0000-000000000099.png`,
        fileName: 'signed.png',
        mimeType: 'image/png',
        fileSizeBytes: 12000,
        mediaType: 'image',
        uploaderId: '11111111-1111-1111-1111-111111111111',
      });

      const validWsId = 'a0000000-0000-4000-8000-00000000000a';
      const validMemberId = 'b0000000-0000-4000-8000-00000000000b';
      const orMock = jest.fn().mockReturnValue({
        maybeSingle: jest.fn().mockResolvedValue({
          data: {
            id: validMemberId,
            workspace_id: validWsId,
            user_id: '33333333-3333-4333-8333-333333333333',
            role: 'editor',
            status: 'approved',
            permissions: {},
            created_at: new Date().toISOString(),
          },
          error: null,
        }),
      });
      const removeStorageMock = jest.fn().mockResolvedValue({ data: [], error: null });
      const fakeStorage = {
        from: () => ({
          createSignedUrls: jest.fn().mockResolvedValue({
            data: [
              {
                path: created.storagePath,
                signedUrl: `https://live-test.supabase.co/storage/v1/object/sign/rexora-media/${created.storagePath}?token=sig123`,
              },
            ],
            error: null,
          }),
          remove: removeStorageMock,
        }),
      };
      jest
        .spyOn(
          supabaseMod.supabaseStorage as unknown as { getAdminClient: () => unknown },
          'getAdminClient'
        )
        .mockReturnValue({ storage: fakeStorage });
      jest.spyOn(supabaseMod, 'getSupabaseForUser').mockReturnValue({
        from: () => ({
          select: () => ({
            eq: () => ({
              or: orMock,
            }),
          }),
        }),
      } as unknown as ReturnType<typeof supabaseMod.getSupabaseForUser>);

      try {
        const items = await mediaService.listMedia(workspaceA);
        const listed = items.find((m) => m.id === created.id);
        expect(listed?.publicUrl).toContain('?token=sig123');

        // Verify SupabaseWorkspaceRepository.getMemberRole resolves by workspace_members.id via .or()
        const wsRepo = new SupabaseWorkspaceRepository();
        const foundMember = await wsRepo.getMemberRole(
          validWsId,
          validMemberId,
          'user-jwt-token'
        );
        expect(foundMember?.role).toBe('editor');
        expect(orMock).toHaveBeenCalledWith(
          `user_id.eq.${validMemberId},id.eq.${validMemberId}`
        );

        // If repo.delete returns false, Storage object must NOT be deleted
        jest.spyOn(mediaRepo, 'delete').mockResolvedValueOnce(false);
        await expect(
          mediaService.deleteMedia({
            mediaId: created.id,
            workspaceId: workspaceA,
            actorId: '11111111-1111-1111-1111-111111111111',
            actorRole: 'owner',
          })
        ).rejects.toThrow();
        expect(removeStorageMock).not.toHaveBeenCalled();

        // Successful DB delete proceeds to remove Storage object
        await mediaService.deleteMedia({
          mediaId: created.id,
          workspaceId: workspaceA,
          actorId: '11111111-1111-1111-1111-111111111111',
          actorRole: 'owner',
        });
        expect(removeStorageMock).toHaveBeenCalledWith([created.storagePath]);
      } finally {
        (env as { SUPABASE_URL: string }).SUPABASE_URL = origUrl;
        (env as { SUPABASE_ANON_KEY: string }).SUPABASE_ANON_KEY = origAnonKey;
      }
    });
  });

  describe('4. SQL Migration 009 Static Schema & Storage Bucket RLS Check', () => {
    it('defines brand_voice column, media index, private rexora-media bucket, and tenant-scoped storage policies', () => {
      const migPath = path.resolve(
        process.cwd(),
        '..',
        'supabase',
        'migrations',
        '20261208000009_phase_c_media_and_settings.sql'
      );
      const sql09 = fs.readFileSync(migPath, 'utf-8');

      expect(sql09).toContain('brand_voice');
      expect(sql09).toContain('idx_media_assets_workspace_created');
      expect(sql09).toContain("'rexora-media'");
      expect(sql09).toContain('storage.objects');
    });
  });
});
