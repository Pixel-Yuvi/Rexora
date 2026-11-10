import request from 'supertest';
import { createApp } from '../app/createApp.js';

describe('System Health & Error Infrastructure', () => {
  const app = createApp();

  it('GET /health returns 200 OK with system status', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('rexora-api');
    expect(typeof res.body.uptimeSeconds).toBe('number');
    expect(res.body.timestamp).toBeDefined();
  });

  it('GET /ready returns 200 OK with database readiness', async () => {
    const res = await request(app).get('/ready');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ready');
    expect(res.body.database).toBe('connected');
  });

  it('Returns RFC 7807 Problem Details on unmatched route (404)', async () => {
    const res = await request(app).get('/api/v1/non-existent-route');
    expect(res.status).toBe(404);
    expect(res.headers['content-type']).toContain('application/problem+json');
    expect(res.body.type).toBe('https://api.rexora.io/errors/not-found');
    expect(res.body.title).toBe('Not Found');
    expect(res.body.status).toBe(404);
    expect(res.body.instance).toBe('/api/v1/non-existent-route');
    expect(res.body.timestamp).toBeDefined();
  });
});
