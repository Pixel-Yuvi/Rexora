import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app/createApp.js';
import { env } from '../config/env.js';
import { db } from '../database/repository.js';
import { authService } from '../services/authService.js';
import { authRateLimiter } from '../middlewares/rateLimiter.js';

describe('Two-Factor Authentication API', () => {
  const app = createApp();
  const ownerId = '11111111-1111-1111-1111-111111111111';
  const ownerToken = jwt.sign(
    { sub: ownerId, email: 'owner@example.com' },
    env.SUPABASE_JWT_SECRET,
  );

  const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

  const latestCode = (userId: string): string => {
    const record = db.twoFactorRecords.find((r) => r.userId === userId);
    if (!record) throw new Error('No 2FA record found');
    const { generateTotp } = jest.requireActual('../utils/totp.js');
    return (generateTotp as (s: string) => string)(record.secret);
  };

  beforeEach(() => {
    db.twoFactorRecords = [];
    authRateLimiter.resetKey('127.0.0.1');
    authRateLimiter.resetKey('::ffff:127.0.0.1');
    authRateLimiter.resetKey('::1');
  });

  describe('POST /api/v1/auth/2fa/setup', () => {
    it('requires authentication', async () => {
      const res = await request(app).post('/api/v1/auth/2fa/setup');
      expect(res.status).toBe(401);
    });

    it('returns secret, otpauth URI and recovery codes', async () => {
      const res = await request(app).post('/api/v1/auth/2fa/setup').set(auth(ownerToken));
      expect(res.status).toBe(200);
      expect(res.body.secret).toMatch(/^[A-Z2-7]+$/);
      expect(res.body.otpauthUri).toContain('otpauth://totp/');
      expect(res.body.recoveryCodes).toHaveLength(10);
    });

    it('returns the same pending setup on repeat calls', async () => {
      const first = await request(app).post('/api/v1/auth/2fa/setup').set(auth(ownerToken));
      const second = await request(app).post('/api/v1/auth/2fa/setup').set(auth(ownerToken));
      expect(second.body.secret).toBe(first.body.secret);
    });
  });

  describe('POST /api/v1/auth/2fa/verify', () => {
    it('rejects an invalid TOTP code during setup', async () => {
      await request(app).post('/api/v1/auth/2fa/setup').set(auth(ownerToken));
      const res = await request(app)
        .post('/api/v1/auth/2fa/verify')
        .set(auth(ownerToken))
        .send({ token: '000000' });
      expect(res.status).toBe(401);
      expect(res.body.code).toBe('UNAUTHORIZED');
    });

    it('enables 2FA with a valid code', async () => {
      await request(app).post('/api/v1/auth/2fa/setup').set(auth(ownerToken));
      const res = await request(app)
        .post('/api/v1/auth/2fa/verify')
        .set(auth(ownerToken))
        .send({ token: latestCode(ownerId) });
      expect(res.status).toBe(200);
      const record = db.twoFactorRecords.find((r) => r.userId === ownerId)!;
      expect(record.status).toBe('enabled');
    });
  });

  describe('2FA sign-in gate', () => {
    async function enableTwoFactor(): Promise<void> {
      await request(app).post('/api/v1/auth/2fa/setup').set(auth(ownerToken));
      await request(app)
        .post('/api/v1/auth/2fa/verify')
        .set(auth(ownerToken))
        .send({ token: latestCode(ownerId) });
    }

    it('sign-in returns twoFactorRequired and a signed pendingToken when 2FA is enabled', async () => {
      await enableTwoFactor();
      const signIn = await request(app)
        .post('/api/v1/auth/sign-in')
        .send({ email: 'owner@example.com', password: 'password123' });
      expect(signIn.status).toBe(200);
      expect(signIn.body.twoFactorRequired).toBe(true);
      expect(signIn.body.twoFactorToken).toBeTruthy();
      expect(signIn.body.accessToken).toBe('');
      expect(signIn.headers['set-cookie']).toBeUndefined();
    });

    it('CRIT-02: rejects passwordless /2fa/challenge without a valid signed pendingToken', async () => {
      await enableTwoFactor();
      const res = await request(app)
        .post('/api/v1/auth/2fa/challenge')
        .send({ email: 'owner@example.com', token: latestCode(ownerId) });
      expect(res.status).toBe(400);

      const forgedRes = await request(app)
        .post('/api/v1/auth/2fa/challenge')
        .send({ pendingToken: ownerToken, token: latestCode(ownerId) });
      expect(forgedRes.status).toBe(401);
    });

    it('POST /api/v1/auth/2fa/challenge completes sign-in with pendingToken and rejects replay', async () => {
      await enableTwoFactor();
      const signIn = await request(app)
        .post('/api/v1/auth/sign-in')
        .send({ email: 'owner@example.com', password: 'password123' });
      const pendingToken = signIn.body.twoFactorToken as string;
      const code = latestCode(ownerId);

      const res = await request(app)
        .post('/api/v1/auth/2fa/challenge')
        .send({ pendingToken, token: code });
      expect(res.status).toBe(200);
      expect(res.body.accessToken).toBeDefined();
      expect(res.body.twoFactorRequired).toBeUndefined();
      expect(res.body.user.email).toBe('owner@example.com');

      // Replaying the same pendingToken must be rejected
      const replayRes = await request(app)
        .post('/api/v1/auth/2fa/challenge')
        .send({ pendingToken, token: code });
      expect(replayRes.status).toBe(401);
    });

    it('POST /api/v1/auth/2fa/challenge rejects a wrong code and locks challenge after repeated failures', async () => {
      await enableTwoFactor();
      const signIn = await request(app)
        .post('/api/v1/auth/sign-in')
        .send({ email: 'owner@example.com', password: 'password123' });
      const pendingToken = signIn.body.twoFactorToken as string;

      for (let i = 0; i < 5; i += 1) {
        const badRes = await request(app)
          .post('/api/v1/auth/2fa/challenge')
          .send({ pendingToken, token: '123456' });
        expect(badRes.status).toBe(401);
      }

      // Challenge is now revoked even if a valid TOTP code is subsequently presented
      const lockedRes = await request(app)
        .post('/api/v1/auth/2fa/challenge')
        .send({ pendingToken, token: latestCode(ownerId) });
      expect(lockedRes.status).toBe(401);
    });

    it('POST /api/v1/auth/2fa/disable without a code works in sandbox mode', async () => {
      await enableTwoFactor();
      const res = await request(app).post('/api/v1/auth/2fa/disable').set(auth(ownerToken));
      expect(res.status).toBe(200);
      const record = db.twoFactorRecords.find((r) => r.userId === ownerId)!;
      expect(record.status).toBe('disabled');
    });
  });

  describe('authService unit-level flow', () => {
    it('setup → verify → signIn gate → challenge', async () => {
      const setup = await authService.setupTwoFactor(ownerId);
      expect(setup.secret.length).toBeGreaterThanOrEqual(16);
      await authService.verifyTwoFactor(ownerId, latestCode(ownerId));

      const tokens = await authService.signIn('owner@example.com', 'password123');
      expect(tokens.twoFactorRequired).toBe(true);
      expect(tokens.twoFactorToken).toBeTruthy();

      const completed = await authService.challengeTwoFactor(
        tokens.twoFactorToken!,
        latestCode(ownerId),
      );
      expect(completed.accessToken).toBeTruthy();
      expect(completed.user.id).toBe(ownerId);
    });
  });
});
