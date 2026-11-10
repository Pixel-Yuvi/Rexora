import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app/createApp.js';
import { env } from '../config/env.js';

describe('Authentication & Token Verification Endpoints', () => {
  const app = createApp();

  it('POST /api/v1/auth/sign-in authenticates existing user with valid token', async () => {
    const res = await request(app)
      .post('/api/v1/auth/sign-in')
      .send({ email: 'yuvraj@rexora.io', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.user.email).toBe('yuvraj@rexora.io');
  });

  it('POST /api/v1/auth/sign-in rejects invalid credentials with 401 Problem Details', async () => {
    const res = await request(app)
      .post('/api/v1/auth/sign-in')
      .send({ email: 'unknown@rexora.io', password: 'wrongpassword' });

    expect(res.status).toBe(401);
    expect(res.headers['content-type']).toContain('application/problem+json');
    expect(res.body.status).toBe(401);
    expect(res.body.title).toBe('Unauthorized');
  });

  it('GET /api/v1/auth/me returns 401 when Authorization header is missing', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
    expect(res.headers['content-type']).toContain('application/problem+json');
  });

  it('GET /api/v1/auth/me returns 401 when token has an invalid signature', async () => {
    const forgedToken = jwt.sign({ sub: 'user-123' }, 'wrong-secret-key');
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${forgedToken}`);

    expect(res.status).toBe(401);
    expect(res.body.detail).toContain('signature is invalid');
  });

  it('GET /api/v1/auth/me returns 200 OK with valid bearer token', async () => {
    const validToken = jwt.sign(
      { sub: '11111111-1111-1111-1111-111111111111', email: 'yuvraj@rexora.io' },
      env.SUPABASE_JWT_SECRET
    );

    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${validToken}`);

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe('yuvraj@rexora.io');
  });
});
