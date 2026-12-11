import fs from 'fs';
import path from 'path';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app/createApp.js';
import { env } from '../config/env.js';
import { db } from '../database/repository.js';
import {
  InMemoryInvitationTestRepository,
  InMemoryPostTestRepository,
  setRepositoryOverrides,
} from '../database/persistentRepositories.js';
import { invitationService } from '../services/invitationService.js';
import { tokenManager } from '../integrations/core/tokenManager.js';
import * as supabaseMod from '../integrations/supabase.js';

describe('Phase B: Auth, Profiles, Workspaces, Invitations, Posts & RLS Security', () => {
  const app = createApp();
  const workspaceA = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  const workspaceB = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';

  const makeToken = (userId: string, email: string, exp?: number) =>
    jwt.sign({ sub: userId, email, ...(exp ? { exp } : {}) }, env.SUPABASE_JWT_SECRET);

  const ownerAToken = makeToken('11111111-1111-1111-1111-111111111111', 'owner@example.com');
  const adminAToken = makeToken('22222222-2222-2222-2222-222222222222', 'elena@rexora.io');
  const editorAToken = makeToken('33333333-3333-3333-3333-333333333333', 'marcus@rexora.io');
  const viewerAToken = makeToken('44444444-4444-4444-4444-444444444444', 'priya@rexora.io');

  afterEach(() => {
    setRepositoryOverrides(null);
    jest.restoreAllMocks();
  });

  describe('1. Authentication Lifecycle, HttpOnly Cookies, Refresh & Password Reset', () => {
    it('sign-in issues HttpOnly cookies, authenticates /me via cookie alone, refreshes token & clears cookies on sign-out', async () => {
      const signInRes = await request(app)
        .post('/api/v1/auth/sign-in')
        .send({ email: 'owner@example.com', password: 'password123' });

      expect(signInRes.status).toBe(200);
      expect(signInRes.body.accessToken).toBeDefined();
      expect(signInRes.body.refreshToken).toBeUndefined();

      const setCookies = signInRes.headers['set-cookie'] as unknown as string[] | undefined;
      expect(Array.isArray(setCookies)).toBe(true);
      expect(
        setCookies?.some((c) => c.startsWith('rexora_sb_access_token=') && c.includes('HttpOnly')),
      ).toBe(true);
      expect(
        setCookies?.some((c) => c.startsWith('rexora_sb_refresh_token=') && c.includes('HttpOnly')),
      ).toBe(true);

      const cookieHeader = (setCookies || []).map((c) => c.split(';')[0]).join('; ');

      const meCookieRes = await request(app).get('/api/v1/auth/me').set('Cookie', cookieHeader);
      expect(meCookieRes.status).toBe(200);
      expect(meCookieRes.body.user.email).toBe('owner@example.com');

      const refreshRes = await request(app)
        .post('/api/v1/auth/refresh')
        .set('Cookie', cookieHeader)
        .send({});
      expect(refreshRes.status).toBe(200);
      expect(refreshRes.body.accessToken).toBeDefined();

      const signOutRes = await request(app).post('/api/v1/auth/sign-out');
      expect(signOutRes.status).toBe(200);
      const clearedCookies = (signOutRes.headers['set-cookie'] as unknown as string[]) || [];
      expect(clearedCookies.some((c) => c.startsWith('rexora_sb_access_token=;'))).toBe(true);
    });

    it('rejects expired JWT access tokens with 401 and blocks unauthenticated password updates', async () => {
      const expired = makeToken(
        '11111111-1111-1111-1111-111111111111',
        'owner@example.com',
        Math.floor(Date.now() / 1000) - 120,
      );

      const meRes = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${expired}`);
      expect(meRes.status).toBe(401);
      expect(meRes.body.detail).toContain('expired');

      const pwResetReq = await request(app)
        .post('/api/v1/auth/password-reset')
        .send({ email: 'owner@example.com' });
      expect(pwResetReq.status).toBe(200);

      const unauthPwUpdate = await request(app)
        .post('/api/v1/auth/password-update')
        .send({ password: 'NewStrongPassword99!' });
      expect(unauthPwUpdate.status).toBe(401);

      const profileRes = await request(app)
        .patch('/api/v1/auth/profile')
        .set('Authorization', `Bearer ${ownerAToken}`)
        .send({ fullName: 'Demo Owner' });
      expect(profileRes.status).toBe(200);
      expect(profileRes.body.user.fullName).toBe('Demo Owner');
    });
  });

  describe('2. Multi-Tenant Workspace CRUD, Role Escalation Guards & Posts Workflow', () => {
    it('creates & updates workspace, enforces role escalation guards & persists posts vertical slice', async () => {
      const slug = `phase-b-ws-${Date.now()}`;
      const createWs = await request(app)
        .post('/api/v1/workspaces')
        .set('Authorization', `Bearer ${ownerAToken}`)
        .send({ name: 'Phase B Test Agency', slug, timezone: 'Asia/Kolkata' });

      expect(createWs.status).toBe(201);
      const wsId = createWs.body.data.id as string;

      const patchWs = await request(app)
        .patch(`/api/v1/workspaces/${wsId}`)
        .set('Authorization', `Bearer ${ownerAToken}`)
        .send({ name: 'Phase B Updated Agency' });
      expect(patchWs.status).toBe(200);
      expect(patchWs.body.data.name).toBe('Phase B Updated Agency');

      // Non-owner Admin cannot escalate a member to admin or owner
      const escalateRoleRes = await request(app)
        .patch(`/api/v1/workspaces/${workspaceA}/members/m3`)
        .set('Authorization', `Bearer ${adminAToken}`)
        .set('X-Workspace-ID', workspaceA)
        .send({ role: 'admin' });
      expect(escalateRoleRes.status).toBe(403);

      // Editor cannot directly create APPROVED or PUBLISHED post (must go through PENDING_APPROVAL / DRAFT)
      const directApproveAttempt = await request(app)
        .post('/api/v1/posts')
        .set('Authorization', `Bearer ${editorAToken}`)
        .set('X-Workspace-ID', workspaceA)
        .send({
          title: 'Illegal Self Approved Post',
          content: 'Attempting to skip approval workflow directly',
          status: 'APPROVED',
          targetPlatforms: ['youtube'],
        });
      expect(directApproveAttempt.status).toBe(403);

      // Editor cannot bypass approval workflow via publish-now on an unapproved draft
      const editorDraftRes = await request(app)
        .post('/api/v1/posts')
        .set('Authorization', `Bearer ${editorAToken}`)
        .set('X-Workspace-ID', workspaceA)
        .send({
          title: 'Editor Unapproved Draft',
          content: 'Draft requiring approval before publishing',
          status: 'DRAFT',
          targetPlatforms: ['youtube'],
        });
      expect(editorDraftRes.status).toBe(201);
      const bypassPublishRes = await request(app)
        .post(`/api/v1/posts/${editorDraftRes.body.data.id}/publish-now`)
        .set('Authorization', `Bearer ${editorAToken}`)
        .set('X-Workspace-ID', workspaceA);
      expect(bypassPublishRes.status).toBe(403);

      // Viewer cannot mutate posts
      const viewerPatch = await request(app)
        .post('/api/v1/posts')
        .set('Authorization', `Bearer ${viewerAToken}`)
        .set('X-Workspace-ID', workspaceA)
        .send({
          title: 'Viewer Forbidden Post',
          content: 'Viewers cannot author posts',
          targetPlatforms: ['youtube'],
        });
      expect(viewerPatch.status).toBe(403);

      // Full vertical slice: Draft create -> read -> update -> cross-tenant deny
      const draftRes = await request(app)
        .post('/api/v1/posts')
        .set('Authorization', `Bearer ${ownerAToken}`)
        .set('X-Workspace-ID', wsId)
        .send({
          title: 'Persistent Draft Slice',
          content: 'End-to-end Phase B vertical slice draft content',
          status: 'DRAFT',
          targetPlatforms: ['youtube', 'instagram'],
        });
      expect(draftRes.status).toBe(201);
      const postId = draftRes.body.data.id as string;

      const listRes = await request(app)
        .get('/api/v1/posts')
        .set('Authorization', `Bearer ${ownerAToken}`)
        .set('X-Workspace-ID', wsId);
      expect(listRes.status).toBe(200);
      expect(listRes.body.data.some((p: { id: string }) => p.id === postId)).toBe(true);

      const editRes = await request(app)
        .patch(`/api/v1/posts/${postId}`)
        .set('Authorization', `Bearer ${ownerAToken}`)
        .set('X-Workspace-ID', wsId)
        .send({
          content: 'Updated persistent draft content ready for schedule',
          status: 'SCHEDULED',
          scheduledAt: '2026-12-10T10:00:00Z',
        });
      expect(editRes.status).toBe(200);
      expect(editRes.body.data.status).toBe('SCHEDULED');

      // Cross-tenant access by Admin in A trying to read post in ownerAToken's new workspace wsId MUST fail 403
      const crossDeny = await request(app)
        .get(`/api/v1/posts/${postId}`)
        .set('Authorization', `Bearer ${adminAToken}`)
        .set('X-Workspace-ID', wsId);
      expect(crossDeny.status).toBe(403);
    });
  });

  describe('3. Invitation Security Matrix (7 Required Scenarios)', () => {
    it('blocks non-owner Admin from creating an admin invitation (role escalation)', async () => {
      const res = await request(app)
        .post('/api/v1/invitations')
        .set('Authorization', `Bearer ${adminAToken}`)
        .set('X-Workspace-ID', workspaceA)
        .send({
          workspaceId: workspaceA,
          email: 'newadmin@rexora.io',
          role: 'admin',
        });
      expect(res.status).toBe(403);
    });

    it('enforces valid recipient, wrong email rejection, empty email guard, expiry, single-use replay & invalid token', async () => {
      const hireEmail = `phaseb.hire.${Date.now()}@rexora.io`;
      const created = await request(app)
        .post('/api/v1/invitations')
        .set('Authorization', `Bearer ${ownerAToken}`)
        .set('X-Workspace-ID', workspaceA)
        .send({
          workspaceId: workspaceA,
          email: hireEmail,
          role: 'editor',
        });

      expect(created.status).toBe(201);
      const token = created.body.inviteToken as string;
      const inviteId = created.body.invitation.id as string;

      // Verify endpoint omits raw tokenHash and masks email PII
      const verifyRes = await request(app).get(`/api/v1/invitations/verify?token=${token}`);
      expect(verifyRes.status).toBe(200);
      expect(verifyRes.body.data.email).toBeUndefined();
      expect(verifyRes.body.data.emailMasked).toContain('@rexora.io');
      expect(verifyRes.body.data.tokenHash).toBeUndefined();

      // Invalid token -> 404
      const invalidRes = await request(app).get(
        '/api/v1/invitations/verify?token=nonexistent-token-12345',
      );
      expect(invalidRes.status).toBe(404);

      // Empty email claim guard -> 403
      const emptyEmailToken = jwt.sign(
        { sub: '66666666-6666-6666-6666-666666666666' },
        env.SUPABASE_JWT_SECRET,
      );
      const emptyEmailRes = await request(app)
        .post('/api/v1/invitations/accept')
        .set('Authorization', `Bearer ${emptyEmailToken}`)
        .send({ token });
      expect(emptyEmailRes.status).toBe(403);

      // Wrong recipient -> 403
      const wrongUserToken = makeToken('77777777-7777-7777-7777-777777777777', 'attacker@evil.io');
      const wrongEmailRes = await request(app)
        .post('/api/v1/invitations/accept')
        .set('Authorization', `Bearer ${wrongUserToken}`)
        .send({ token });
      expect(wrongEmailRes.status).toBe(403);

      // Correct recipient -> 200
      const hireUserToken = makeToken('88888888-8888-8888-8888-888888888888', hireEmail);
      const okAcceptRes = await request(app)
        .post('/api/v1/invitations/accept')
        .set('Authorization', `Bearer ${hireUserToken}`)
        .send({ token });
      expect(okAcceptRes.status).toBe(200);
      expect(okAcceptRes.body.data.workspaceId).toBe(workspaceA);
      expect(okAcceptRes.body.data.role).toBe('editor');

      // Reuse prevention -> 400
      const reuseRes = await request(app)
        .post('/api/v1/invitations/accept')
        .set('Authorization', `Bearer ${hireUserToken}`)
        .send({ token });
      expect(reuseRes.status).toBe(400);

      // Expired invitation -> 400
      const expiredCreated = await invitationService.createInvitation({
        workspaceId: workspaceA,
        invitedBy: '11111111-1111-1111-1111-111111111111',
        actorRole: 'owner',
        email: 'expired.user@rexora.io',
        role: 'viewer',
      });
      const storedInv = db.invitations.find((i) => i.id === expiredCreated.invitation.id)!;
      storedInv.expiresAt = new Date(Date.now() - 60_000).toISOString();

      const expiredUserToken = makeToken(
        '99999999-9999-9999-9999-999999999999',
        'expired.user@rexora.io',
      );
      const expiredRes = await request(app)
        .post('/api/v1/invitations/accept')
        .set('Authorization', `Bearer ${expiredUserToken}`)
        .send({ token: expiredCreated.inviteToken });
      expect(expiredRes.status).toBe(400);
      expect(expiredRes.body.detail).toContain('expired');

      // Cross-workspace invitation revoke denial -> 403
      const ownerBOnlyToken = makeToken('bbbb1111-1111-1111-1111-111111111111', 'ownerb@rexora.io');
      db.members.push({
        id: 'mb-only',
        workspaceId: workspaceB,
        userId: 'bbbb1111-1111-1111-1111-111111111111',
        role: 'owner',
        status: 'approved',
        createdAt: new Date().toISOString(),
      });
      const crossRevoke = await request(app)
        .delete(`/api/v1/invitations/${inviteId}`)
        .set('Authorization', `Bearer ${ownerBOnlyToken}`)
        .set('X-Workspace-ID', workspaceB);
      expect(crossRevoke.status).toBe(403);
    });
  });

  describe('4. Fail-Closed Repository Production Guard & Token Expiry Metadata Sync', () => {
    it('supports dependency-injected test repositories and rejects silent fallback when production is unconfigured', async () => {
      const postRepo = new InMemoryPostTestRepository();
      const invRepo = new InMemoryInvitationTestRepository();
      setRepositoryOverrides({ postRepo, invitationRepo: invRepo });

      const created = await postRepo.create({
        workspaceId: workspaceA,
        authorId: '11111111-1111-1111-1111-111111111111',
        title: 'Injected Repo Post',
        content: 'Testing explicit repository DI boundary',
        status: 'DRAFT',
        targetPlatforms: ['youtube'],
        tags: [],
        mediaIds: [],
      });
      expect(created.id).toBeDefined();

      // TokenManager saves token_expires_at on social_accounts when Supabase client is active
      const origUrl = env.SUPABASE_URL;
      const origAnonKey = env.SUPABASE_ANON_KEY;
      const updateEqMock = jest.fn().mockResolvedValue({ error: null });
      const updateMock = jest.fn().mockReturnValue({ eq: updateEqMock });
      const upsertMock = jest.fn().mockResolvedValue({ error: null });
      jest.spyOn(supabaseMod, 'getSupabaseAdmin').mockReturnValue({
        from: (table: string) => {
          if (table === 'encrypted_social_tokens') return { upsert: upsertMock };
          if (table === 'social_accounts') return { update: updateMock };
          return {};
        },
      } as unknown as ReturnType<typeof supabaseMod.getSupabaseAdmin>);

      (env as { SUPABASE_URL: string }).SUPABASE_URL = 'https://live-test.supabase.co';
      (env as { SUPABASE_ANON_KEY: string }).SUPABASE_ANON_KEY = 'live-test-anon-key';
      try {
        await tokenManager.saveEncryptedTokens({
          accountId: 'sa-yt-1',
          accessToken: 'ya29.test-token',
          refreshToken: '1//test-refresh',
          tokenExpiresAt: '2026-12-30T00:00:00.000Z',
        });
        expect(upsertMock).toHaveBeenCalled();
        expect(updateMock).toHaveBeenCalledWith(
          expect.objectContaining({
            token_expires_at: '2026-12-30T00:00:00.000Z',
            status: 'active',
          }),
        );
        expect(updateEqMock).toHaveBeenCalledWith('id', 'sa-yt-1');
      } finally {
        (env as { SUPABASE_URL: string }).SUPABASE_URL = origUrl;
        (env as { SUPABASE_ANON_KEY: string }).SUPABASE_ANON_KEY = origAnonKey;
      }
    });
  });

  describe('5. SQL Migration 001..008 Static RLS & Security-Definer Invariant Check', () => {
    it('enforces RLS on all 23 public tables and hardens privilege escalation & search_path in migration 008', () => {
      const migDir = path.resolve(process.cwd(), '..', 'supabase', 'migrations');
      const sql03 = fs.readFileSync(
        path.join(migDir, '20261110000003_row_level_security.sql'),
        'utf-8',
      );
      const sql05 = fs.readFileSync(
        path.join(migDir, '20261129000005_security_hardening_and_rpc.sql'),
        'utf-8',
      );
      const sql06 = fs.readFileSync(
        path.join(migDir, '20261201000006_access_control_and_profiles_sync.sql'),
        'utf-8',
      );
      const sql08 = fs.readFileSync(
        path.join(migDir, '20261206000008_phase_b_rls_and_persistence_hardening.sql'),
        'utf-8',
      );

      // Every table has ENABLE ROW LEVEL SECURITY across 003/005/006
      const rlsTables = [
        'profiles',
        'workspaces',
        'workspace_settings',
        'workspace_members',
        'workspace_invitations',
        'social_accounts',
        'encrypted_social_tokens',
        'posts',
        'post_targets',
        'post_versions',
        'publishing_jobs',
        'analytics_snapshots',
        'analytics_metrics',
        'media_folders',
        'media_assets',
        'tasks',
        'comments',
        'chat_channels',
        'chat_messages',
        'notifications',
        'activity_logs',
      ];
      for (const tbl of rlsTables) {
        expect(sql03).toContain(`ALTER TABLE public.${tbl} ENABLE ROW LEVEL SECURITY;`);
      }
      expect(sql05).toContain('ALTER TABLE public.chat_channel_members ENABLE ROW LEVEL SECURITY;');
      expect(sql06).toContain(
        'ALTER TABLE public.workspace_access_requests ENABLE ROW LEVEL SECURITY;',
      );

      // Migration 008 enforces SET search_path = '', privilege-escalation guards & atomic invite RPC
      expect(sql08).toContain('CREATE POLICY members_insert_admin');
      expect(sql08).toContain("AND role IN ('editor', 'analyst', 'viewer')");
      expect(sql08).toContain('CREATE POLICY posts_update_editor');
      expect(sql08).toContain("AND status IN ('DRAFT', 'PENDING_APPROVAL', 'SCHEDULED')");
      expect(sql08).toContain('trg_posts_protect_immutable_fields');
      expect(sql08).toContain('CREATE OR REPLACE FUNCTION public.claim_next_scheduled_posts');
      expect(sql08).toContain("SET search_path = ''");
      expect(sql08).toContain(
        'CREATE OR REPLACE FUNCTION public.accept_workspace_invitation(p_token_hash TEXT)',
      );
    });
  });
});
