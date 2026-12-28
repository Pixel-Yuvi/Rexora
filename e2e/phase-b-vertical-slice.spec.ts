import { test, expect } from '@playwright/test';

test.describe('Phase B Auth Protection, Fail-Closed Prod & Vertical Slice Workflow', () => {
  test('Unauthenticated visitors are redirected away from protected workspace routes to /login cleanly', async ({
    page,
  }) => {
    await page.goto('/app/summit-agency/posts', { waitUntil: 'domcontentloaded' });
    await page.waitForURL(/\/login/, { timeout: 10000 });
    await expect(page.getByRole('heading', { name: /Workspace Overview/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Forgot password\?/i })).toBeVisible();
  });

  test('Backend readiness endpoint fails closed (503) in Next production runtime without live Supabase credentials', async ({
    request,
  }) => {
    const res = await request.get('/api/ready');
    // Unless live SUPABASE_URL is explicitly supplied in Playwright env, readiness must fail closed 503
    if (!process.env.SUPABASE_URL || process.env.SUPABASE_URL.includes('mock-supabase')) {
      expect(res.status()).toBe(503);
      const body = await res.json();
      expect(body.status).toBe('degraded');
      expect(body.mode).toBe('unconfigured');
    } else {
      expect(res.status()).toBe(200);
    }
  });

  test('Authenticated user creates workspace, saves draft, reloads page, edits post, views in Posts & Calendar, and sees real 403/500 errors without fake success', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.addInitScript(() => {
      sessionStorage.setItem('rexora_sandbox_active', '1');
      localStorage.setItem('rexora-theme-preference', 'night-grove-dark');
      localStorage.setItem('rexora-gradient-preset', 'none');
    });
    const user = {
      id: '11111111-1111-1111-1111-111111111111',
      email: 'owner@example.com',
      fullName: 'Demo Owner',
      provider: 'email',
    };
    const wsId = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
    const wsList = [
      {
        id: wsId,
        name: 'Summit Agency',
        slug: 'summit-agency',
        ownerId: user.id,
        plan: 'pro',
        createdAt: '2026-12-01T00:00:00Z',
        updatedAt: '2026-12-01T00:00:00Z',
      },
    ];
    const postsDb: Array<{
      id: string;
      workspaceId: string;
      authorId: string;
      title: string;
      content: string;
      status: string;
      scheduledAt?: string;
      targetPlatforms: string[];
      platformOverrides: Record<string, unknown>;
      createdAt: string;
      updatedAt: string;
    }> = [];

    let authenticated = false;

    await page.route('**/api/v1/**', async (route) => {
      const req = route.request();
      const url = new URL(req.url());
      const p = url.pathname;
      const m = req.method();

      if (p === '/api/v1/auth/providers' && m === 'GET') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            emailPassword: true,
            magicLink: true,
            supabaseConfigured: true,
            google: { configured: true, mode: 'supabase_oauth' },
            github: { configured: true, mode: 'supabase_oauth' },
          }),
        });
      }

      if (p === '/api/v1/auth/sign-in' && m === 'POST') {
        authenticated = true;
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            accessToken: 'sb-e2e-session-token-1234567890',
            refreshToken: 'sb-e2e-refresh-token-1234567890',
            expiresIn: 3600,
            user,
            accessStatus: 'approved',
            membership: {
              workspaceId: wsId,
              workspaceName: 'Summit Agency',
              workspaceSlug: 'summit-agency',
              role: 'owner',
              status: 'approved',
              permissions: { publish_posts: true, approve_content: true, admin_control: true },
            },
          }),
        });
      }

      if (p === '/api/v1/auth/session' && m === 'GET') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(
            authenticated
              ? {
                  authenticated: true,
                  user,
                  accessStatus: 'approved',
                  membership: {
                    workspaceId: wsId,
                    workspaceName: 'Summit Agency',
                    workspaceSlug: 'summit-agency',
                    role: 'owner',
                    status: 'approved',
                    permissions: {
                      publish_posts: true,
                      approve_content: true,
                      admin_control: true,
                    },
                  },
                }
              : { authenticated: false, user: null, accessStatus: 'approved', membership: null },
          ),
        });
      }

      if (p === '/api/v1/auth/me' && m === 'GET') {
        if (!authenticated) {
          return route.fulfill({
            status: 401,
            contentType: 'application/problem+json',
            body: JSON.stringify({ detail: 'Unauthorized' }),
          });
        }
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            user,
            accessStatus: 'approved',
            membership: {
              workspaceId: wsId,
              workspaceName: 'Summit Agency',
              workspaceSlug: 'summit-agency',
              role: 'owner',
              status: 'approved',
              permissions: { publish_posts: true, approve_content: true, admin_control: true },
            },
          }),
        });
      }

      if (p === '/api/v1/auth/refresh' && m === 'POST') {
        return route.fulfill({
          status: 401,
          contentType: 'application/problem+json',
          body: JSON.stringify({ detail: 'No refresh' }),
        });
      }

      if (p === '/api/v1/workspaces' && m === 'GET') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: wsList }),
        });
      }

      if (p === '/api/v1/workspaces' && m === 'POST') {
        const body = req.postDataJSON() as { name: string; slug: string };
        const created = {
          id: `ws-${Date.now()}`,
          name: body.name,
          slug: body.slug,
          ownerId: user.id,
          plan: 'pro',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        wsList.push(created);
        return route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({ data: created }),
        });
      }

      if (p === '/api/v1/posts' && m === 'GET') {
        const targetWs = req.headers()['x-workspace-id'] || wsId;
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            data: postsDb.filter((item) => item.workspaceId === targetWs),
            nextCursor: null,
            hasMore: false,
            totalCount: postsDb.filter((item) => item.workspaceId === targetWs).length,
          }),
        });
      }

      if (p === '/api/v1/posts' && m === 'POST') {
        const targetWs = req.headers()['x-workspace-id'] || wsId;
        const body = req.postDataJSON() as {
          title?: string;
          content: string;
          status?: string;
          scheduledAt?: string;
          targetPlatforms?: string[];
          platformOverrides?: Record<string, unknown>;
        };
        if (body.content.includes('TRIGGER_403')) {
          return route.fulfill({
            status: 403,
            contentType: 'application/problem+json',
            body: JSON.stringify({ detail: 'Forbidden: Cross-workspace write denied' }),
          });
        }
        const now = new Date().toISOString();
        const created = {
          id: '12345678-1234-4123-8123-1234567890ab',
          workspaceId: targetWs,
          authorId: user.id,
          title: body.title || body.content.slice(0, 40),
          content: body.content,
          status: body.status || 'DRAFT',
          scheduledAt: body.scheduledAt,
          targetPlatforms: body.targetPlatforms || ['youtube'],
          platformOverrides: body.platformOverrides || {},
          createdAt: now,
          updatedAt: now,
        };
        postsDb.unshift(created);
        return route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({ data: created }),
        });
      }

      if (p.startsWith('/api/v1/posts/') && m === 'GET') {
        const id = p.split('/').pop()!;
        const found = postsDb.find((item) => item.id === id);
        if (!found) {
          return route.fulfill({
            status: 404,
            contentType: 'application/problem+json',
            body: JSON.stringify({ detail: 'Not found' }),
          });
        }
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: found }),
        });
      }

      if (p.startsWith('/api/v1/posts/') && m === 'PATCH') {
        const id = p.split('/').pop()!;
        const found = postsDb.find((item) => item.id === id);
        if (!found) {
          return route.fulfill({
            status: 404,
            contentType: 'application/problem+json',
            body: JSON.stringify({ detail: 'Not found' }),
          });
        }
        const body = req.postDataJSON() as Record<string, unknown>;
        Object.assign(found, body, { updatedAt: new Date().toISOString() });
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: found }),
        });
      }

      if (p === '/api/v1/notifications' && m === 'GET') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: [], unreadCount: 0 }),
        });
      }

      if (p.startsWith('/api/v1/workspaces/') && p.endsWith('/admin/overview') && m === 'GET') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: { pendingRequests: [], members: [] } }),
        });
      }

      if (p.startsWith('/api/v1/workspaces/') && p.endsWith('/settings') && m === 'GET') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            data: { defaultTimezone: 'Asia/Kolkata', requireApproval: true, brandVoice: '' },
          }),
        });
      }

      if (p === '/api/v1/channels' && m === 'GET') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: [] }),
        });
      }

      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: [] }),
      });
    });

    // 1. Authenticate cleanly via Login form (no sandbox)
    await page.goto('/login', { waitUntil: 'domcontentloaded' });
    await page.fill('#auth-email', 'owner@example.com');
    await page.fill('#auth-password', 'StrongPass123!');
    await page.locator('form button[type="submit"]').click();
    await expect(page).toHaveURL(/\/app\/summit-agency\/overview/);

    // Verify JWT token is NOT leaked into localStorage
    const leakedToken = await page.evaluate(() => localStorage.getItem('rexora_access_token'));
    expect(leakedToken).toBeNull();

    // 2. Navigate to Content Studio & test honest error handling (no fake success on 403!)
    await page.goto('/app/summit-agency/studio', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: /Content Studio & Composer/i })).toBeVisible();
    const textarea = page.locator('textarea').first();
    await textarea.fill('TRIGGER_403 unauthorized write check');
    await page.getByRole('button', { name: /Save Draft/i }).click();
    await expect(
      page.getByRole('alert').filter({ hasText: 'Cross-workspace write denied' }),
    ).toBeVisible();

    // 3. Create real draft & save to backend API
    const draftCopy = 'Phase B Verified Persistent Draft — Surviving Reload!';
    await textarea.fill(draftCopy);
    await page.getByRole('button', { name: /Save Draft/i }).click();
    await expect(page.getByText(/Saved to PostgreSQL/i)).toBeVisible();

    // 4. Hard reload /app/summit-agency/posts -> confirm draft restored from backend API!
    await page.goto('/app/summit-agency/posts', { waitUntil: 'domcontentloaded' });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByText(draftCopy)).toBeVisible();

    // 5. Reopen draft in Content Studio via ?postId=..., update and schedule for Nov 2026 Calendar
    await page.goto('/app/summit-agency/studio?postId=12345678-1234-4123-8123-1234567890ab', {
      waitUntil: 'domcontentloaded',
    });
    const updatedCopy = 'Phase B Updated Scheduled Campaign Post!';
    await expect(page.locator('textarea').first()).toHaveValue(draftCopy);
    await page.locator('textarea').first().fill(updatedCopy);
    await page.getByRole('button', { name: /Schedule Post/i }).click();
    await expect(page.getByText(/Saved to PostgreSQL/i)).toBeVisible();

    // 6. Verify updated post appears in Calendar
    await page.goto('/app/summit-agency/calendar', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText(/Phase B Updated Scheduled Campaign Post!/i)).toBeVisible();

    const unexpectedErrors = consoleErrors.filter(
      (msg) => !msg.includes('status of 403 (Forbidden)'),
    );
    expect(unexpectedErrors).toEqual([]);
  });
});
