import { test, expect } from '@playwright/test';

test.describe('Phase C Authenticated Media Vault, Approvals, Team, Settings & Activity Wiring', () => {
  test('Authenticated user manages Media Vault, Approvals, Team, Settings brandVoice, and Activity Log via live APIs without console errors', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    const user = {
      id: '11111111-1111-1111-1111-111111111111',
      email: 'elena@rexora.io',
      fullName: 'Elena Vance',
      provider: 'email',
    };
    const wsId = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
    const wsSettings = {
      workspaceId: wsId,
      name: 'Summit Agency',
      slug: 'summit-agency',
      timezone: 'Asia/Kolkata',
      requireApproval: true,
      brandVoice: 'Initial clean brand voice',
    };

    const mediaDb = [
      {
        id: 'med-live-1',
        workspaceId: wsId,
        storagePath: 'ws/cloud-campaign.png',
        fileName: 'Cloud-Campaign-Video.png',
        publicUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&q=80',
        mimeType: 'image/png',
        fileSizeBytes: 1250000,
        mediaType: 'image' as const,
        createdAt: '2026-12-08T10:00:00Z',
      },
    ];

    const postsDb = [
      {
        id: 'post-approval-1',
        workspaceId: wsId,
        authorId: user.id,
        authorName: 'Marcus Chen',
        title: 'Q4 Feature Launch',
        content: 'Shipping full Postgres persistence across Rexora workspaces.',
        status: 'PENDING_APPROVAL',
        targetPlatforms: ['youtube'],
        platformOverrides: {},
        createdAt: '2026-12-08T09:00:00Z',
        updatedAt: '2026-12-08T09:00:00Z',
      },
    ];

    const teamDb = [
      {
        id: 'mem-owner',
        workspaceId: wsId,
        userId: '00000000-0000-0000-0000-000000000001',
        name: 'Workspace Owner',
        email: 'owner@rexora.io',
        role: 'owner',
        status: 'approved',
        createdAt: '2026-12-01T00:00:00Z',
      },
      {
        id: 'mem-editor',
        workspaceId: wsId,
        userId: '33333333-3333-3333-3333-333333333333',
        name: 'Marcus Chen',
        email: 'marcus@rexora.io',
        role: 'editor',
        status: 'approved',
        createdAt: '2026-12-02T00:00:00Z',
      },
    ];

    const activityDb = [
      {
        id: 'act-live-1',
        workspaceId: wsId,
        actorId: user.id,
        action: 'create',
        entityType: 'media',
        entityId: 'med-live-1',
        details: { summary: 'Uploaded Cloud Campaign Video into persistent vault' },
        createdAt: '2026-12-08T10:05:00Z',
      },
    ];

    let authenticated = false;
    let deletedMemberCalls = 0;
    let savedBrandVoice = '';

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
            google: { configured: false, mode: 'unconfigured' },
            github: { configured: false, mode: 'unconfigured' },
          }),
        });
      }

      if (p === '/api/v1/auth/sign-in' && m === 'POST') {
        authenticated = true;
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            accessToken: 'sb-phase-c-token',
            refreshToken: 'sb-phase-c-refresh',
            expiresIn: 3600,
            user,
            accessStatus: 'approved',
            membership: {
              workspaceId: wsId,
              workspaceName: wsSettings.name,
              workspaceSlug: wsSettings.slug,
              role: 'admin',
              status: 'approved',
              permissions: {
                publish_posts: true,
                manage_channels: true,
                use_ai_studio: true,
                use_creative_studio: true,
                approve_content: true,
                manage_media: true,
                view_analytics: true,
                run_scheduler: true,
                admin_control: true,
              },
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
                    workspaceName: wsSettings.name,
                    workspaceSlug: wsSettings.slug,
                    role: 'admin',
                    status: 'approved',
                    permissions: {
                      publish_posts: true,
                      manage_channels: true,
                      use_ai_studio: true,
                      use_creative_studio: true,
                      approve_content: true,
                      manage_media: true,
                      view_analytics: true,
                      run_scheduler: true,
                      admin_control: true,
                    },
                  },
                }
              : { authenticated: false, user: null, accessStatus: 'approved', membership: null },
          ),
        });
      }

      if (p === '/api/v1/workspaces' && m === 'GET') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            data: [
              {
                id: wsId,
                name: wsSettings.name,
                slug: wsSettings.slug,
                timezone: wsSettings.timezone,
                ownerId: '00000000-0000-0000-0000-000000000001',
                plan: 'pro',
                createdAt: '2026-12-01T00:00:00Z',
                updatedAt: '2026-12-01T00:00:00Z',
              },
            ],
          }),
        });
      }

      if (p === `/api/v1/workspaces/${wsId}/settings` && m === 'GET') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: wsSettings }),
        });
      }

      if (p === `/api/v1/workspaces/${wsId}/settings` && m === 'PATCH') {
        const body = req.postDataJSON() as {
          brandVoice?: string;
          timezone?: string;
          requireApproval?: boolean;
        };
        if (typeof body.brandVoice === 'string') {
          wsSettings.brandVoice = body.brandVoice;
          savedBrandVoice = body.brandVoice;
        }
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: wsSettings }),
        });
      }

      if (p === `/api/v1/workspaces/${wsId}` && m === 'PATCH') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: wsSettings }),
        });
      }

      if (p === '/api/v1/media' && m === 'GET') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: mediaDb }),
        });
      }

      if (p === '/api/v1/media/med-live-1' && m === 'DELETE') {
        const idx = mediaDb.findIndex((i) => i.id === 'med-live-1');
        if (idx >= 0) mediaDb.splice(idx, 1);
        return route.fulfill({ status: 204, body: '' });
      }

      if (p === '/api/v1/posts' && m === 'GET') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: postsDb }),
        });
      }

      if (p === '/api/v1/posts/post-approval-1/approve' && m === 'POST') {
        postsDb[0]!.status = 'APPROVED';
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: postsDb[0] }),
        });
      }

      if (p === `/api/v1/workspaces/${wsId}/members` && m === 'GET') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: teamDb }),
        });
      }

      if (p === `/api/v1/workspaces/${wsId}/members/mem-editor` && m === 'DELETE') {
        deletedMemberCalls += 1;
        const idx = teamDb.findIndex((t) => t.id === 'mem-editor');
        if (idx >= 0) teamDb.splice(idx, 1);
        return route.fulfill({ status: 204, body: '' });
      }

      if (p === `/api/v1/workspaces/${wsId}/activity` && m === 'GET') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: activityDb }),
        });
      }

      if (p === '/api/v1/notifications' && m === 'GET') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: [], unreadCount: 0 }),
        });
      }

      if (p === '/api/v1/channels' && m === 'GET') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: [] }),
        });
      }

      if (p === `/api/v1/workspaces/${wsId}/admin/overview` && m === 'GET') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: { pendingRequests: [], members: teamDb } }),
        });
      }

      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: [] }),
      });
    });

    // 1. Authenticate
    await page.goto('/login', { waitUntil: 'domcontentloaded' });
    await page.fill('#auth-email', user.email);
    await page.fill('#auth-password', 'StrongPass123!');
    await page.locator('form button[type="submit"]').click();
    await page.waitForURL(/\/app\/summit-agency\/overview/, { timeout: 15000 });

    // 2. Media Library live listing & deletion
    await page.goto('/app/summit-agency/media', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText('Cloud Campaign Video')).toBeVisible();
    await expect(page.getByRole('button', { name: /Upload Asset/i })).toBeVisible();

    // 3. Approvals live workflow (PENDING_APPROVAL -> APPROVED)
    await page.goto('/app/summit-agency/approvals', { waitUntil: 'domcontentloaded' });
    await expect(
      page.getByText('Shipping full Postgres persistence across Rexora workspaces.'),
    ).toBeVisible();
    await page.getByRole('button', { name: /Approve & Queue/i }).click();
    await page.getByRole('button', { name: /Approved Queue/i }).click();
    await expect(
      page.getByText('Shipping full Postgres persistence across Rexora workspaces.'),
    ).toBeVisible();

    // 4. Team live directory, dynamic member profile & member removal
    await page.goto('/app/summit-agency/team', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText('Elena Vance')).toBeVisible();
    await expect(page.getByText('Marcus Chen')).toBeVisible();
    await page.getByTitle('Remove Member').click();
    expect(deletedMemberCalls).toBe(1);
    await expect(page.getByText('Marcus Chen')).not.toBeVisible();

    // 5. Settings hides Danger Zone when authenticated & persists Brand Voice
    await page.goto('/app/summit-agency/settings', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('button', { name: 'Danger Zone' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Brand Identity' }).click();
    const voiceInput = page.getByPlaceholder(/Describe your brand tone/i);
    await voiceInput.fill('Crisp technical operator tone.');
    await page.getByRole('button', { name: /Save Changes/i }).click();
    await expect.poll(() => savedBrandVoice).toBe('Crisp technical operator tone.');

    // 6. Activity Log renders real API audit entries
    await page.goto('/app/summit-agency/activity', { waitUntil: 'domcontentloaded' });
    await expect(
      page.getByText('Uploaded Cloud Campaign Video into persistent vault'),
    ).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });
});
