import request from 'supertest';
import { createApp } from '../app/createApp.js';

describe('v1Router Route Mounting (/api/v1/entitlements & /api/v1/storage)', () => {
  const app = createApp();

  it('mounts GET /api/v1/entitlements returning 200 with free_self_hosted active edition', async () => {
    const res = await request(app).get('/api/v1/entitlements');

    expect(res.status).toBe(200);
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.body.data.edition).toBe('self_hosted');
    expect(res.body.data.activePlan).toBe('free_self_hosted');
    expect(res.body.data.billing.checkoutAvailable).toBe(false);
    expect(res.body.data.trial.trialStatus).toBe('disabled');
  });

  it('mounts GET /api/v1/entitlements/plans returning active free_self_hosted and available: false planned tiers', async () => {
    const res = await request(app).get('/api/v1/entitlements/plans');

    expect(res.status).toBe(200);
    expect(res.body.data.plans).toHaveLength(3);
    expect(res.body.data.plans[0]).toMatchObject({
      id: 'free_self_hosted',
      status: 'active',
      available: true,
    });
    expect(res.body.data.plans[1]).toMatchObject({
      id: 'basic_hosted_trial',
      status: 'planned_inactive',
      available: false,
    });
    expect(res.body.data.plans[2]).toMatchObject({
      id: 'paid_hosted',
      status: 'planned_inactive',
      available: false,
    });
  });

  it('mounts GET /api/v1/storage/providers behind authMiddleware (401 when unauthenticated)', async () => {
    const res = await request(app).get('/api/v1/storage/providers');

    expect(res.status).toBe(401);
    expect(res.headers['content-type']).toContain('application/problem+json');
  });

  it('mounts GET /api/v1/storage/connections behind authMiddleware (401 when unauthenticated)', async () => {
    const res = await request(app).get('/api/v1/storage/connections');

    expect(res.status).toBe(401);
    expect(res.headers['content-type']).toContain('application/problem+json');
  });
});
