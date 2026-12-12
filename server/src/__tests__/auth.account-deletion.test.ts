import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app/createApp.js';
import { env } from '../config/env.js';
import { db } from '../database/repository.js';

describe('Account Deletion Request API', () => {
  const app = createApp();
  const ownerId = '11111111-1111-1111-1111-111111111111';
  const ownerToken = jwt.sign(
    { sub: ownerId, email: 'owner@example.com' },
    env.SUPABASE_JWT_SECRET,
  );

  const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

  beforeEach(() => {
    db.accountDeletionRequests = [];
  });

  it('POST /api/v1/auth/account/delete requires authentication', async () => {
    const res = await request(app).post('/api/v1/auth/account/delete').send({ reason: 'bye' });
    expect(res.status).toBe(401);
  });

  it('POST /api/v1/auth/account/delete creates a pending request with future scheduledAt', async () => {
    const res = await request(app)
      .post('/api/v1/auth/account/delete')
      .set(auth(ownerToken))
      .send({ reason: 'Testing deletion flow' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('pending');
    expect(res.body.email).toBe('owner@example.com');
    expect(new Date(res.body.scheduledAt).getTime()).toBeGreaterThan(Date.now());
  });

  it('POST /api/v1/auth/account/delete returns the existing pending request on repeat', async () => {
    await request(app).post('/api/v1/auth/account/delete').set(auth(ownerToken)).send({});
    const second = await request(app).post('/api/v1/auth/account/delete').set(auth(ownerToken)).send({});
    expect(second.status).toBe(200);
    expect(db.accountDeletionRequests.filter((r) => r.userId === ownerId)).toHaveLength(1);
  });

  it('POST /api/v1/auth/account/delete/cancel cancels the pending request', async () => {
    await request(app).post('/api/v1/auth/account/delete').set(auth(ownerToken)).send({});
    const cancel = await request(app)
      .post('/api/v1/auth/account/delete/cancel')
      .set(auth(ownerToken));
    expect(cancel.status).toBe(200);
    const record = db.accountDeletionRequests.find((r) => r.userId === ownerId)!;
    expect(record.status).toBe('cancelled');
    expect(record.cancelledAt).toBeDefined();
  });

  it('POST /api/v1/auth/account/delete/cancel without a request returns 400', async () => {
    const res = await request(app)
      .post('/api/v1/auth/account/delete/cancel')
      .set(auth(ownerToken));
    expect(res.status).toBe(400);
  });

  it('rejects a reason longer than 500 characters', async () => {
    const res = await request(app)
      .post('/api/v1/auth/account/delete')
      .set(auth(ownerToken))
      .send({ reason: 'x'.repeat(501) });
    expect(res.status).toBe(400);
  });
});
