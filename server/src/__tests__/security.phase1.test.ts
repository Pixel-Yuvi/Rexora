import fs from 'fs';
import path from 'path';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { createApp } from '../app/createApp.js';
import { env } from '../config/env.js';
import * as supabaseMod from '../integrations/supabase.js';
import { db } from '../database/repository.js';
import { authService } from '../services/authService.js';
import { workspaceService } from '../services/workspaceService.js';
import { chatService } from '../services/chatService.js';
import { tokenManager } from '../integrations/core/tokenManager.js';
import { generateTotp } from '../utils/totp.js';
import {
  InMemoryAuthSessionRevocationTestRepository,
  InMemoryTwoFactorTestRepository,
  SupabaseChatRepository,
  SupabaseTwoFactorRepository,
  hashRecoveryCode,
  setRepositoryOverrides,
} from '../database/persistentRepositories.js';

const MIGRATIONS_DIR = path.resolve(process.cwd(), '../supabase/migrations');

describe('Phase 1 Security Hardening — Logical Unit 1 (CRIT-01, HIGH-06b, HIGH-07b)', () => {
  const migration12Path = path.join(MIGRATIONS_DIR, '20261215000012_phase_f_security_hardening.sql');
  const sql12 = fs.readFileSync(migration12Path, 'utf8');

  describe('Migration 012 SQL Security Contracts', () => {
    it('CRIT-01: removes vulnerable resolve_my_workspace_access(TEXT) and locks bootstrap_configured_owner to service_role', () => {
      expect(sql12).toContain('DROP FUNCTION IF EXISTS public.resolve_my_workspace_access(TEXT);');
      expect(sql12).toContain('CREATE OR REPLACE FUNCTION public.resolve_my_workspace_access()');
      expect(sql12).toContain(
        'GRANT EXECUTE ON FUNCTION public.resolve_my_workspace_access() TO authenticated, service_role;',
      );
      expect(sql12).toContain(
        'CREATE OR REPLACE FUNCTION public.bootstrap_configured_owner(\n  p_user_id UUID,\n  p_owner_email TEXT\n)',
      );
      expect(sql12).toContain(
        'REVOKE ALL ON FUNCTION public.bootstrap_configured_owner(UUID, TEXT) FROM anon, authenticated;',
      );
      expect(sql12).toContain(
        'GRANT EXECUTE ON FUNCTION public.bootstrap_configured_owner(UUID, TEXT) TO service_role;',
      );
    });

    it('NEW-02 / NEW-03: defines user_two_factor, account_deletion_requests, auth_session_epochs, revoked_auth_tokens with RLS and restricted grants', () => {
      expect(sql12).toContain('ALTER TABLE public.user_two_factor ENABLE ROW LEVEL SECURITY;');
      expect(sql12).toContain(
        'REVOKE ALL ON TABLE public.user_two_factor FROM PUBLIC, anon, authenticated;',
      );
      expect(sql12).toContain(
        'ALTER TABLE public.account_deletion_requests ENABLE ROW LEVEL SECURITY;',
      );
      expect(sql12).toContain('ALTER TABLE public.auth_session_epochs ENABLE ROW LEVEL SECURITY;');
      expect(sql12).toContain('ALTER TABLE public.revoked_auth_tokens ENABLE ROW LEVEL SECURITY;');
    });

    it('HIGH-06b: requires approved active workspace membership in storage DELETE policy rexora_media_delete_admin_or_owner', () => {
      expect(sql12).toContain('CREATE POLICY rexora_media_delete_admin_or_owner ON storage.objects');
      expect(sql12).toContain("AND wm.status = 'approved'");
      expect(sql12).toContain("AND wm.workspace_id::text = (storage.foldername(name))[2]");
      expect(sql12).toContain("wm.role IN ('owner', 'admin')");
      expect(sql12).toContain("(owner = (SELECT auth.uid()) AND wm.role = 'editor')");
    });

    it('HIGH-07b: constrains chat_channels INSERT created_by and synchronizes chat_channel_members via trigger', () => {
      expect(sql12).toContain('AND created_by = (SELECT auth.uid())');
      expect(sql12).toContain('CREATE OR REPLACE FUNCTION public.sync_chat_channel_members()');
      expect(sql12).toContain('CREATE TRIGGER trg_sync_chat_channel_members');
      expect(sql12).toContain("AND wm.status = 'approved'");
    });
  });

  describe('CRIT-01: WorkspaceService.resolveUserAccess RPC separation', () => {
    const originalUrl = env.SUPABASE_URL;
    const originalAnon = env.SUPABASE_ANON_KEY;
    const originalOwnerEmail = env.ADMIN_OWNER_EMAIL;

    afterEach(() => {
      jest.restoreAllMocks();
      env.SUPABASE_URL = originalUrl;
      env.SUPABASE_ANON_KEY = originalAnon;
      env.ADMIN_OWNER_EMAIL = originalOwnerEmail;
    });

    it('calls parameterless resolve_my_workspace_access RPC for ordinary authenticated users without p_owner_email', async () => {
      env.SUPABASE_URL = 'https://example.supabase.co';
      env.SUPABASE_ANON_KEY = 'anon-key';
      env.ADMIN_OWNER_EMAIL = 'boss@rexora.io';

      const userRpc = jest.fn().mockResolvedValue({
        data: { accessStatus: 'pending_approval', membership: null },
        error: null,
      });
      const adminRpc = jest.fn();

      jest.spyOn(supabaseMod, 'getSupabaseForUser').mockReturnValue({
        rpc: userRpc,
      } as unknown as ReturnType<typeof supabaseMod.getSupabaseForUser>);
      jest.spyOn(supabaseMod, 'getSupabaseAdmin').mockReturnValue({
        rpc: adminRpc,
      } as unknown as ReturnType<typeof supabaseMod.getSupabaseAdmin>);

      const result = await workspaceService.resolveUserAccess(
        {
          id: '55555555-5555-5555-5555-555555555555',
          email: 'attacker@evil.io',
          fullName: 'Attacker',
        },
        'user-jwt',
      );

      expect(userRpc).toHaveBeenCalledTimes(1);
      expect(userRpc).toHaveBeenCalledWith('resolve_my_workspace_access');
      expect(adminRpc).not.toHaveBeenCalled();
      expect(result.accessStatus).toBe('pending_approval');
    });

    it('uses service_role bootstrap_configured_owner strictly when backend ADMIN_OWNER_EMAIL matches', async () => {
      env.SUPABASE_URL = 'https://example.supabase.co';
      env.SUPABASE_ANON_KEY = 'anon-key';
      env.ADMIN_OWNER_EMAIL = 'Boss@Rexora.io';

      const userRpc = jest.fn();
      const adminRpc = jest.fn().mockResolvedValue({
        data: {
          accessStatus: 'approved',
          membership: {
            workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
            workspaceName: 'Summit Agency',
            workspaceSlug: 'summit-agency',
            role: 'owner',
            status: 'approved',
          },
        },
        error: null,
      });

      jest.spyOn(supabaseMod, 'getSupabaseForUser').mockReturnValue({
        rpc: userRpc,
      } as unknown as ReturnType<typeof supabaseMod.getSupabaseForUser>);
      jest.spyOn(supabaseMod, 'getSupabaseAdmin').mockReturnValue({
        rpc: adminRpc,
      } as unknown as ReturnType<typeof supabaseMod.getSupabaseAdmin>);

      const result = await workspaceService.resolveUserAccess(
        {
          id: '11111111-1111-1111-1111-111111111111',
          email: 'boss@rexora.io',
          fullName: 'Founder',
        },
        'owner-jwt',
      );

      expect(adminRpc).toHaveBeenCalledWith('bootstrap_configured_owner', {
        p_user_id: '11111111-1111-1111-1111-111111111111',
        p_owner_email: 'boss@rexora.io',
      });
      expect(userRpc).not.toHaveBeenCalled();
      expect(result.membership?.role).toBe('owner');
    });
  });

  describe('HIGH-07b: Private chat channel member filtering & relational sync', () => {
    const originalUrl = env.SUPABASE_URL;
    const originalAnon = env.SUPABASE_ANON_KEY;

    afterEach(() => {
      jest.restoreAllMocks();
      env.SUPABASE_URL = originalUrl;
      env.SUPABASE_ANON_KEY = originalAnon;
    });

    it('strips users outside the workspace when creating a private channel in-memory', async () => {
      const outsiderId = '99999999-9999-4999-8999-999999999999';
      const ch = await chatService.createChannel({
        workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        createdBy: '11111111-1111-1111-1111-111111111111',
        name: `private-sync-${Date.now()}`,
        isPrivate: true,
        memberIds: [
          '33333333-3333-3333-3333-333333333333', // approved member of workspace A
          outsiderId, // non-member of workspace A
        ],
      });

      expect(ch.memberIds).toContain('11111111-1111-1111-1111-111111111111');
      expect(ch.memberIds).toContain('33333333-3333-3333-3333-333333333333');
      expect(ch.memberIds).not.toContain(outsiderId);
    });

    it('merges relational chat_channel_members rows in SupabaseChatRepository.listChannels', async () => {
      env.SUPABASE_URL = 'https://example.supabase.co';
      env.SUPABASE_ANON_KEY = 'anon-key';
      const repo = new SupabaseChatRepository();
      const wsId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
      const channelId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
      const creatorId = '11111111-1111-4111-8111-111111111111';
      const invitedMemberId = '33333333-3333-4333-8333-333333333333';

      const mockClient = {
        from: (table: string) => {
          if (table === 'chat_channels') {
            return {
              select: () => ({
                eq: () => ({
                  order: async () => ({
                    data: [
                      {
                        id: channelId,
                        workspace_id: wsId,
                        name: 'exec-private',
                        topic: null,
                        is_private: true,
                        member_ids: [],
                        created_by: creatorId,
                        created_at: '2026-12-15T00:00:00Z',
                        updated_at: '2026-12-15T00:00:00Z',
                      },
                    ],
                    error: null,
                  }),
                }),
              }),
            };
          }
          if (table === 'chat_channel_members') {
            return {
              select: () => ({
                in: async () => ({
                  data: [{ channel_id: channelId, user_id: invitedMemberId }],
                  error: null,
                }),
              }),
            };
          }
          throw new Error(`Unexpected table ${table}`);
        },
      };

      jest
        .spyOn(supabaseMod, 'getSupabaseForUser')
        .mockReturnValue(mockClient as unknown as ReturnType<typeof supabaseMod.getSupabaseForUser>);

      const channels = await repo.listChannels(wsId, invitedMemberId, 'mock-token');
      expect(channels).toHaveLength(1);
      expect(channels[0].memberIds).toContain(invitedMemberId);
    });
  });

  describe('CRIT-02 & NEW-02: 2FA Enforcement Across OAuth, Supabase Session, and Encrypted DB Persistence', () => {
    const app = createApp();
    const ownerId = '11111111-1111-1111-1111-111111111111';
    const originalUrl = env.SUPABASE_URL;
    const originalAnon = env.SUPABASE_ANON_KEY;
    const originalOwnerEmail = env.ADMIN_OWNER_EMAIL;

    beforeEach(() => {
      db.twoFactorRecords = [];
    });

    afterEach(() => {
      setRepositoryOverrides(null);
      jest.restoreAllMocks();
      env.SUPABASE_URL = originalUrl;
      env.SUPABASE_ANON_KEY = originalAnon;
      env.ADMIN_OWNER_EMAIL = originalOwnerEmail;
      db.twoFactorRecords = [];
    });

    it('NEW-02: /api/v1/auth/oauth/exchange enforces 2FA and issues sealed pendingToken without auth cookies', async () => {
      const setup = await authService.setupTwoFactor(ownerId);
      await authService.verifyTwoFactor(ownerId, generateTotp(setup.secret));

      const authCode = tokenManager.encryptToken(
        JSON.stringify({
          jti: 'oauth-jti-2fa-test-1',
          tokens: {
            accessToken: 'should-not-leak',
            refreshToken: 'should-not-leak-refresh',
            expiresIn: 86400,
            user: {
              id: ownerId,
              email: 'owner@example.com',
              fullName: 'Demo Owner',
              provider: 'google',
            },
          },
          provider: 'google',
          intent: 'login',
          exp: Date.now() + 60_000,
        }),
      );

      const res = await request(app).post('/api/v1/auth/oauth/exchange').send({ authCode });
      expect(res.status).toBe(200);
      expect(res.body.twoFactorRequired).toBe(true);
      expect(res.body.twoFactorToken).toBeTruthy();
      expect(res.body.accessToken).toBe('');
      expect(res.headers['set-cookie']).toBeUndefined();

      // Completing challenge with recovery code succeeds and issues session
      const challengeRes = await request(app)
        .post('/api/v1/auth/2fa/challenge')
        .send({ pendingToken: res.body.twoFactorToken, token: setup.recoveryCodes[0] });
      expect(challengeRes.status).toBe(200);
      expect(challengeRes.body.accessToken).toBeTruthy();
      expect(challengeRes.headers['set-cookie']).toBeDefined();

      // Reusing the same recovery code on a second sign-in fails
      const secondSignIn = await request(app)
        .post('/api/v1/auth/sign-in')
        .send({ email: 'owner@example.com', password: 'password123' });
      const reuseRes = await request(app)
        .post('/api/v1/auth/2fa/challenge')
        .send({ pendingToken: secondSignIn.body.twoFactorToken, token: setup.recoveryCodes[0] });
      expect(reuseRes.status).toBe(401);
    });

    it('NEW-02: /api/v1/auth/supabase/session blocks unverified GoTrue sessions when 2FA is enabled until /2fa/challenge passes', async () => {
      const supaUserId = '11111111-1111-4111-8111-111111111111';
      setRepositoryOverrides({
        profileRepo: {
          getById: async () => ({
            id: supaUserId,
            email: 'owner@example.com',
            fullName: 'Demo Owner',
            timezone: 'UTC',
            preferredTheme: 'dark',
            uiPreferences: {},
          }),
          getByEmail: async () => null,
          upsertProfile: async () => ({
            id: supaUserId,
            email: 'owner@example.com',
            fullName: 'Demo Owner',
            timezone: 'UTC',
            preferredTheme: 'dark',
            uiPreferences: {},
          }),
          updateOwnProfile: async () => ({
            id: supaUserId,
            email: 'owner@example.com',
            fullName: 'Demo Owner',
            timezone: 'UTC',
            preferredTheme: 'dark',
            uiPreferences: {},
          }),
        },
        twoFactorRepo: new InMemoryTwoFactorTestRepository(),
        authRevocationRepo: new InMemoryAuthSessionRevocationTestRepository(),
      });
      const setup = await authService.setupTwoFactor(supaUserId);
      await authService.verifyTwoFactor(supaUserId, generateTotp(setup.secret));

      env.SUPABASE_URL = 'https://example.supabase.co';
      env.SUPABASE_ANON_KEY = 'anon-key';
      env.ADMIN_OWNER_EMAIL = 'owner@example.com';

      const goTrueJwt = jwt.sign(
        {
          sub: supaUserId,
          email: 'owner@example.com',
          aud: 'authenticated',
          iss: 'https://example.supabase.co/auth/v1',
        },
        env.SUPABASE_JWT_SECRET,
        { expiresIn: 3600 },
      );

      jest.spyOn(supabaseMod, 'getSupabaseAnon').mockReturnValue({
        auth: {
          getUser: async () => ({
            data: {
              user: {
                id: supaUserId,
                email: 'owner@example.com',
                user_metadata: { full_name: 'Demo Owner' },
                app_metadata: { provider: 'email' },
              },
            },
            error: null,
          }),
        },
      } as unknown as ReturnType<typeof supabaseMod.getSupabaseAnon>);

      jest.spyOn(supabaseMod, 'getSupabaseAdmin').mockReturnValue({
        rpc: async () => ({
          data: {
            accessStatus: 'approved',
            membership: {
              workspaceId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
              workspaceName: 'Summit Agency',
              workspaceSlug: 'summit-agency',
              role: 'owner',
              status: 'approved',
            },
          },
          error: null,
        }),
        from: (table: string) => {
          if (table === 'profiles') {
            return {
              upsert: () => ({
                select: () => ({
                  single: async () => ({
                    data: {
                      id: ownerId,
                      email: 'owner@example.com',
                      full_name: 'Demo Owner',
                      avatar_url: null,
                      timezone: 'UTC',
                      preferred_theme: 'dark',
                      ui_preferences: {},
                    },
                    error: null,
                  }),
                }),
              }),
              select: () => ({
                eq: () => ({
                  maybeSingle: async () => ({
                    data: {
                      id: ownerId,
                      email: 'owner@example.com',
                      full_name: 'Demo Owner',
                      avatar_url: null,
                      timezone: 'UTC',
                      preferred_theme: 'dark',
                      ui_preferences: {},
                    },
                    error: null,
                  }),
                }),
              }),
            };
          }
          return {
            upsert: async () => ({ error: null }),
            insert: () => ({
              select: async () => ({ data: [{ jti: 'ok' }], error: null }),
            }),
            select: () => ({
              eq: () => ({
                maybeSingle: async () => ({ data: null, error: null }),
              }),
            }),
          };
        },
      } as unknown as ReturnType<typeof supabaseMod.getSupabaseAdmin>);

      jest.spyOn(supabaseMod, 'getSupabaseForUser').mockReturnValue({
        rpc: async () => ({
          data: {
            accessStatus: 'approved',
            membership: {
              workspaceId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
              workspaceName: 'Summit Agency',
              workspaceSlug: 'summit-agency',
              role: 'owner',
              status: 'approved',
            },
          },
          error: null,
        }),
        from: () => ({
          select: () => ({
            eq: () => ({
              maybeSingle: async () => ({
                data: {
                  id: ownerId,
                  email: 'owner@example.com',
                  full_name: 'Demo Owner',
                  avatar_url: null,
                  timezone: 'UTC',
                  preferred_theme: 'dark',
                  ui_preferences: {},
                },
                error: null,
              }),
            }),
          }),
        }),
      } as unknown as ReturnType<typeof supabaseMod.getSupabaseForUser>);

      // Raw unverified GoTrue token cannot hit protected routes directly while 2FA is enrolled
      const directAttempt = await request(app)
        .get('/api/v1/workspaces')
        .set('Authorization', `Bearer ${goTrueJwt}`);
      expect(directAttempt.status).toBe(401);
      expect(directAttempt.body.detail).toContain('Two-factor authentication');

      // Also /supabase/session does not leak accessToken or cookies until TOTP passes
      const sessionRes = await request(app)
        .post('/api/v1/auth/supabase/session')
        .send({ accessToken: goTrueJwt, refreshToken: 'raw-refresh-token' });
      expect(sessionRes.status).toBe(200);
      expect(sessionRes.body.twoFactorRequired).toBe(true);
      expect(sessionRes.body.twoFactorToken).toBeTruthy();
      expect(sessionRes.body.accessToken).toBe('');
      expect(sessionRes.headers['set-cookie']).toBeUndefined();

      const verifiedRes = await request(app)
        .post('/api/v1/auth/2fa/challenge')
        .send({
          pendingToken: sessionRes.body.twoFactorToken,
          token: generateTotp(setup.secret),
        });
      expect(verifiedRes.status).toBe(200);
      expect(verifiedRes.body.accessToken).toBe(goTrueJwt);
      expect(verifiedRes.headers['set-cookie']).toBeDefined();
    });

    it('NEW-02: SupabaseTwoFactorRepository encrypts secrets with AES-256-GCM and hashes recovery codes', async () => {
      const repo = new SupabaseTwoFactorRepository();
      let persistedPayload: Record<string, unknown> | null = null;

      jest.spyOn(supabaseMod, 'getSupabaseAdmin').mockReturnValue({
        from: (table: string) => {
          expect(table).toBe('user_two_factor');
          return {
            upsert: (payload: Record<string, unknown>) => {
              persistedPayload = payload;
              return {
                select: () => ({
                  single: async () => ({
                    data: {
                      id: payload.id,
                      user_id: payload.user_id,
                      secret_encrypted: payload.secret_encrypted,
                      status: payload.status,
                      enabled_at: payload.enabled_at,
                      disabled_at: payload.disabled_at,
                      created_at: '2026-12-15T00:00:00Z',
                    },
                    error: null,
                  }),
                }),
              };
            },
          };
        },
      } as unknown as ReturnType<typeof supabaseMod.getSupabaseAdmin>);

      const saved = await repo.saveRecord({
        id: '11111111-1111-4111-8111-111111111111',
        userId: '22222222-2222-4222-8222-222222222222',
        secret: 'JBSWY3DPEHPK3PXP',
        recoveryCodes: ['12345', '67890'],
        status: 'enabled',
        createdAt: '2026-12-15T00:00:00Z',
      });

      expect(persistedPayload).not.toBeNull();
      expect(String(persistedPayload!.secret_encrypted)).toMatch(/^v1:/);
      expect(String(persistedPayload!.secret_encrypted)).not.toContain('JBSWY3DPEHPK3PXP');
      expect(persistedPayload!.recovery_codes_hashes).toEqual([
        hashRecoveryCode('12345'),
        hashRecoveryCode('67890'),
      ]);
      expect(saved.secret).toBe('JBSWY3DPEHPK3PXP');
    });
  });
});
