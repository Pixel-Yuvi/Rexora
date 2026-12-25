import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app/createApp.js';
import { env } from '../config/env.js';
import { aiAssistantService } from '../services/aiAssistantService.js';
import { instagramConnector } from '../integrations/instagram/instagramConnector.js';
import { facebookConnector } from '../integrations/facebook/facebookConnector.js';

describe('Phase 4 hardening regressions', () => {
  const originalEnv = process.env.NODE_ENV;
  const originalFetch = global.fetch;

  afterEach(() => {
    process.env.NODE_ENV = originalEnv;
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  describe('SEC-NEW-01: AI egress isolation', () => {
    it('never sends user drafts to unauthenticated api.kilo.ai when OFM is unconfigured', async () => {
      process.env.NODE_ENV = 'development';
      const fetchSpy = jest.fn().mockRejectedValue(new Error('Should not call external network'));
      global.fetch = fetchSpy as typeof fetch;

      const result = await aiAssistantService.generateFreeAgentDraft({
        prompt: 'Write a calm product launch announcement',
        tone: 'executive',
        contextCaption: 'Private draft campaign details',
      });

      expect(fetchSpy).not.toHaveBeenCalled();
      expect(result.provenance).toBe('free_agent_fallback');
      expect(result.model).toBe('rexora-local-fallback');
    });
  });

  describe('SEC-NEW-02: Meta connectors fail closed without fake tokens', () => {
    it('Instagram exchangeCode rejects with 501 instead of fabricating IGQV tokens', async () => {
      await expect(
        instagramConnector.exchangeCode('real-looking-code', 'https://example.com/cb'),
      ).rejects.toMatchObject({
        code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
        statusCode: 501,
      });
    });

    it('Instagram refreshToken rejects with 501 instead of fabricating refreshed tokens', async () => {
      await expect(instagramConnector.refreshToken('some-token')).rejects.toMatchObject({
        code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
        statusCode: 501,
      });
    });

    it('Facebook exchangeCode rejects with 501 instead of fabricating EAAB tokens', async () => {
      await expect(
        facebookConnector.exchangeCode('real-looking-code', 'https://example.com/cb'),
      ).rejects.toMatchObject({
        code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
        statusCode: 501,
      });
    });

    it('Facebook refreshToken rejects with 501 instead of fabricating refreshed tokens', async () => {
      await expect(facebookConnector.refreshToken('some-token')).rejects.toMatchObject({
        code: 'PROVIDER_TRANSPORT_NOT_IMPLEMENTED',
        statusCode: 501,
      });
    });
  });

  describe('SEC-NEW-03 & SEC-NEW-04: Profile validation & theme enum', () => {
    const app = createApp();
    const userToken = jwt.sign(
      {
        sub: '11111111-1111-4111-8111-111111111111',
        email: 'member@example.com',
        type: 'access',
        aud: 'authenticated',
        iss: 'rexora-api',
      },
      env.SUPABASE_JWT_SECRET,
      { algorithm: 'HS256', expiresIn: '1h' },
    );

    it('rejects javascript: avatarUrl in PATCH /api/v1/auth/profile', async () => {
      const res = await request(app)
        .patch('/api/v1/auth/profile')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ avatarUrl: 'javascript:alert(1)' });

      expect(res.status).toBe(400);
    });

    it('accepts luxury and amoled preferredTheme values', async () => {
      const resLuxury = await request(app)
        .patch('/api/v1/auth/profile')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ preferredTheme: 'luxury', fullName: 'Alex Rivera' });

      expect(resLuxury.status).not.toBe(400);

      const resAmoled = await request(app)
        .patch('/api/v1/auth/profile')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ preferredTheme: 'amoled' });

      expect(resAmoled.status).not.toBe(400);
    });
  });
});
