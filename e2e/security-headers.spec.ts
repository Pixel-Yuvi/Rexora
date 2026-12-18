import { test, expect } from '@playwright/test';

test.describe('Phase A3 Security Headers Verification across SSR, Static & API Routes', () => {
  const routes = ['/login', '/', '/features', '/studio', '/security'];

  for (const route of routes) {
    test(`Enforces unified security headers on ${route}`, async ({ request }) => {
      const response = await request.get(route);
      expect(response.status()).toBeLessThan(400);

      const headers = response.headers();
      expect(headers['x-frame-options']?.toUpperCase()).toBe('DENY');
      expect(headers['x-content-type-options']?.toLowerCase()).toBe('nosniff');
      expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
      expect(headers['strict-transport-security']).toContain('max-age=31536000');
      expect(headers['permissions-policy']).toContain('camera=()');

      const csp = headers['content-security-policy'] || '';
      expect(csp).toContain("default-src 'self'");
      expect(csp).toContain("frame-ancestors 'none'");
      expect(csp).toContain("object-src 'none'");
    });
  }

  test('Enforces DENY framing, nosniff, Referrer-Policy & HSTS on Express API health route', async ({
    request,
  }) => {
    const response = await request.get('/api/health');
    expect(response.status()).toBe(200);
    const headers = response.headers();
    expect(headers['x-frame-options']?.toUpperCase()).toBe('DENY');
    expect(headers['x-content-type-options']?.toLowerCase()).toBe('nosniff');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['strict-transport-security']).toContain('max-age=31536000');
  });
});
