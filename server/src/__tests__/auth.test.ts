import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app/createApp.js';
import { env } from '../config/env.js';

describe('Authentication & Token Verification Endpoints', () => {
  const app = createApp();

  it('POST /api/v1/auth/sign-in authenticates existing user with valid token', async () => {
    const res = await request(app)
      .post('/api/v1/auth/sign-in')
      .send({ email: 'owner@example.com', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.user.email).toBe('owner@example.com');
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
      { sub: '11111111-1111-1111-1111-111111111111', email: 'owner@example.com' },
      env.SUPABASE_JWT_SECRET,
    );

    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${validToken}`);

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe('owner@example.com');
    expect(res.body.accessStatus).toBe('approved');
  });

  it('GET /api/v1/auth/providers returns configured auth provider flags', async () => {
    const res = await request(app).get('/api/v1/auth/providers');
    expect(res.status).toBe(200);
    expect(res.body.emailPassword).toBe(true);
    expect(res.body.google).toBeDefined();
    expect(res.body.github).toBeDefined();
  });

  it('Gmail sign-up enters pending_approval gate until verified by Owner in Admin Control, and honors granular capabilities', async () => {
    const workspaceId = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
    const gmail = `newmember.${Date.now()}@gmail.com`;

    // 1. User signs up with a real Gmail address
    const signUpRes = await request(app)
      .post('/api/v1/auth/sign-up')
      .send({ email: gmail, password: 'StrongPassword123', fullName: 'Neha Kapoor' });

    expect(signUpRes.status).toBe(201);
    expect(signUpRes.body.accessStatus).toBe('pending_approval');
    expect(signUpRes.body.accessToken).toBeDefined();
    const applicantToken = signUpRes.body.accessToken as string;

    // 2. Unverified member is blocked from entering company workspace
    const blockedWsRes = await request(app)
      .get(`/api/v1/workspaces/${workspaceId}`)
      .set('Authorization', `Bearer ${applicantToken}`);
    expect(blockedWsRes.status).toBe(403);
    expect(blockedWsRes.body.detail).toContain('awaiting');

    // 3. Owner inspects Admin Control overview and approves the Gmail applicant with restricted AI capability
    const ownerToken = jwt.sign(
      { sub: '11111111-1111-1111-1111-111111111111', email: 'owner@example.com' },
      env.SUPABASE_JWT_SECRET,
    );

    const overviewRes = await request(app)
      .get(`/api/v1/workspaces/${workspaceId}/admin/overview`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(overviewRes.status).toBe(200);
    const pendingReq = overviewRes.body.data.pendingRequests.find(
      (r: { email: string }) => r.email === gmail,
    );
    expect(pendingReq).toBeDefined();

    const approveRes = await request(app)
      .post(`/api/v1/workspaces/${workspaceId}/admin/approve`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        requestId: pendingReq.id,
        role: 'editor',
        permissions: { use_ai_studio: false, publish_posts: true },
      });
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.data.status).toBe('approved');
    const approvedMemberId = approveRes.body.data.id as string;

    // 4. Verified member can now enter workspace, but Admin-revoked AI capability blocks /ai/assist
    const allowedWsRes = await request(app)
      .get(`/api/v1/workspaces/${workspaceId}`)
      .set('Authorization', `Bearer ${applicantToken}`);
    expect(allowedWsRes.status).toBe(200);

    const blockedAiRes = await request(app)
      .post('/api/v1/ai/assist')
      .set('Authorization', `Bearer ${applicantToken}`)
      .set('X-Workspace-ID', workspaceId)
      .send({
        mode: 'generate_hooks',
        topicOrDraft: 'Launch video announcement for Rexora v2',
        targetPlatforms: ['youtube'],
      });
    expect(blockedAiRes.status).toBe(403);
    expect(blockedAiRes.body.detail).toContain('use_ai_studio');

    // 5. Owner grants use_ai_studio and member can immediately use AI Studio
    const grantRes = await request(app)
      .patch(`/api/v1/workspaces/${workspaceId}/admin/members/${approvedMemberId}/permissions`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ permissions: { use_ai_studio: true } });
    expect(grantRes.status).toBe(200);

    const allowedAiRes = await request(app)
      .post('/api/v1/ai/assist')
      .set('Authorization', `Bearer ${applicantToken}`)
      .set('X-Workspace-ID', workspaceId)
      .send({
        mode: 'generate_hooks',
        topicOrDraft: 'Launch video announcement for Rexora v2',
        targetPlatforms: ['youtube'],
      });
    expect(allowedAiRes.status).toBe(200);

    // 6. Non-owner Admin cannot grant admin_control or demote Owner
    const adminToken = jwt.sign(
      { sub: '22222222-2222-2222-2222-222222222222', email: 'elena@rexora.io' },
      env.SUPABASE_JWT_SECRET,
    );
    const escalateRes = await request(app)
      .patch(`/api/v1/workspaces/${workspaceId}/admin/members/${approvedMemberId}/permissions`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'admin', permissions: { admin_control: true } });
    expect(escalateRes.status).toBe(403);
  });

  it('Google & GitHub OAuth routes generate state/PKCE, complete callback, and exchange encrypted auth_code', async () => {
    const prevGoogleId = env.GOOGLE_CLIENT_ID;
    const prevGoogleSecret = env.GOOGLE_CLIENT_SECRET;
    const prevGithubId = env.GITHUB_CLIENT_ID;
    const prevGithubSecret = env.GITHUB_CLIENT_SECRET;
    const origFetch = global.fetch;

    env.GOOGLE_CLIENT_ID = 'test-google-client-id';
    env.GOOGLE_CLIENT_SECRET = 'test-google-client-secret';
    env.GITHUB_CLIENT_ID = 'test-github-client-id';
    env.GITHUB_CLIENT_SECRET = 'test-github-client-secret';

    try {
      // Google start URL
      const gStart = await request(app).get(
        '/api/v1/auth/oauth/google?intent=authorize&format=json',
      );
      expect(gStart.status).toBe(200);
      const gAuthUrl = new URL(gStart.body.authorizationUrl);
      expect(gAuthUrl.hostname).toBe('accounts.google.com');
      expect(gAuthUrl.searchParams.get('scope')).toContain('youtube.readonly');
      const gState = gAuthUrl.searchParams.get('state')!;

      // Mock Google token + userinfo fetch
      global.fetch = (async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('oauth2.googleapis.com/token')) {
          return new Response(JSON.stringify({ access_token: 'goog_tok_123' }), { status: 200 });
        }
        if (url.includes('openidconnect.googleapis.com/v1/userinfo')) {
          return new Response(
            JSON.stringify({
              email: 'google.creator@gmail.com',
              email_verified: true,
              name: 'Google Creator',
              picture: 'https://lh3.googleusercontent.com/avatar.png',
            }),
            { status: 200 },
          );
        }
        if (url.includes('github.com/login/oauth/access_token')) {
          return new Response(JSON.stringify({ access_token: 'gh_tok_123' }), { status: 200 });
        }
        if (url === 'https://api.github.com/user') {
          return new Response(
            JSON.stringify({
              login: 'octodev',
              name: 'Octo Dev',
              avatar_url: 'https://avatars.githubusercontent.com/u/1',
            }),
            { status: 200 },
          );
        }
        if (url === 'https://api.github.com/user/emails') {
          return new Response(
            JSON.stringify([{ email: 'octo@gmail.com', primary: true, verified: true }]),
            { status: 200 },
          );
        }
        throw new Error(`Unexpected fetch URL: ${url}`);
      }) as typeof fetch;

      const gCb = await request(app).get(
        `/api/v1/auth/oauth/google/callback?code=g_code_ok&state=${encodeURIComponent(gState)}`,
      );
      expect(gCb.status).toBe(302);
      const cbRedirect = new URL(gCb.headers.location);
      const gAuthCode = cbRedirect.searchParams.get('auth_code')!;
      expect(gAuthCode).toBeTruthy();

      const gExchange = await request(app)
        .post('/api/v1/auth/oauth/exchange')
        .send({ authCode: gAuthCode });
      expect(gExchange.status).toBe(200);
      expect(gExchange.body.user.email).toBe('google.creator@gmail.com');
      expect(gExchange.body.user.provider).toBe('google');
      expect(gExchange.body.accessStatus).toBe('pending_approval');

      // GitHub start + callback + exchange
      const ghStart = await request(app).get('/api/v1/auth/oauth/github?format=json');
      expect(ghStart.status).toBe(200);
      const ghAuthUrl = new URL(ghStart.body.authorizationUrl);
      expect(ghAuthUrl.hostname).toBe('github.com');
      const ghState = ghAuthUrl.searchParams.get('state')!;

      const ghCb = await request(app).get(
        `/api/v1/auth/oauth/github/callback?code=gh_code_ok&state=${encodeURIComponent(ghState)}`,
      );
      expect(ghCb.status).toBe(302);
      const ghAuthCode = new URL(ghCb.headers.location).searchParams.get('auth_code')!;

      const ghExchange = await request(app)
        .post('/api/v1/auth/oauth/exchange')
        .send({ authCode: ghAuthCode });
      expect(ghExchange.status).toBe(200);
      expect(ghExchange.body.user.email).toBe('octo@gmail.com');
      expect(ghExchange.body.user.provider).toBe('github');
    } finally {
      global.fetch = origFetch;
      env.GOOGLE_CLIENT_ID = prevGoogleId;
      env.GOOGLE_CLIENT_SECRET = prevGoogleSecret;
      env.GITHUB_CLIENT_ID = prevGithubId;
      env.GITHUB_CLIENT_SECRET = prevGithubSecret;
    }
  });
});
