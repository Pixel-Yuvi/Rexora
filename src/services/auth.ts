export type AutomationCapability =
  | 'publish_posts'
  | 'manage_channels'
  | 'use_ai_studio'
  | 'use_creative_studio'
  | 'approve_content'
  | 'manage_media'
  | 'view_analytics'
  | 'run_scheduler'
  | 'admin_control';

export type MemberPermissions = Record<AutomationCapability, boolean>;
export type AccessStatus = 'approved' | 'pending_approval' | 'rejected';

export interface MembershipSummary {
  workspaceId: string;
  workspaceName: string;
  workspaceSlug: string;
  role: 'owner' | 'admin' | 'editor' | 'analyst' | 'viewer';
  status: 'pending' | 'approved' | 'rejected';
  permissions: MemberPermissions;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  provider?: 'email' | 'google' | 'github';
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresIn?: number;
  user: AuthUser;
  accessStatus?: AccessStatus;
  membership?: MembershipSummary | null;
  requiresEmailConfirmation?: boolean;
  message?: string;
  provider?: 'email' | 'google' | 'github';
  /** Set when the account has 2FA enabled; a TOTP challenge must be completed. */
  twoFactorRequired?: boolean;
  /** Signed pending 2FA challenge token returned after verified primary authentication. */
  twoFactorToken?: string;
}

export interface TwoFactorSetupResult {
  secret: string;
  otpauthUri: string;
  recoveryCodes: string[];
}

export interface AccountDeletionRequest {
  id: string;
  userId: string;
  email: string;
  reason?: string;
  status: 'pending' | 'completed' | 'cancelled';
  scheduledAt: string;
  createdAt: string;
  completedAt?: string;
  cancelledAt?: string;
}

export interface AuthProvidersStatus {
  emailPassword: boolean;
  magicLink: boolean;
  supabaseConfigured: boolean;
  google: {
    configured: boolean;
    mode: 'direct_oauth' | 'supabase_oauth' | 'unconfigured';
  };
  github: {
    configured: boolean;
    mode: 'direct_oauth' | 'supabase_oauth' | 'unconfigured';
  };
}

export const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || '/api/v1';

// In-memory token holder (never persisted to localStorage; HTTP-only cookies handle persistence across reloads)
let inMemoryAccessToken: string | null = null;
let inMemoryRefreshPromise: Promise<AuthSession | null> | null = null;

export function getInMemoryAccessToken(): string | null {
  return inMemoryAccessToken;
}

class AuthService {
  private userKey = 'rexora_user';
  private accessKey = 'rexora_access_meta';

  getAccessToken(): string | null {
    return inMemoryAccessToken;
  }

  getCurrentUser(): AuthUser | null {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(this.userKey);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  getStoredAccessMeta(): {
    accessStatus: AccessStatus;
    membership: MembershipSummary | null;
  } | null {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(this.accessKey);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  persistSession(data: AuthSession): void {
    if (data.accessToken) {
      inMemoryAccessToken = data.accessToken;
    }
    if (typeof window === 'undefined') return;
    // Purge legacy localStorage token keys cleanly (Phase B1 cookie migration)
    localStorage.removeItem('rexora_access_token');
    localStorage.setItem(this.userKey, JSON.stringify(data.user));
    localStorage.setItem(
      this.accessKey,
      JSON.stringify({
        accessStatus: data.accessStatus ?? 'approved',
        membership: data.membership ?? null,
      }),
    );
  }

  async getProviders(): Promise<AuthProvidersStatus> {
    if (
      !process.env.NEXT_PUBLIC_API_BASE_URL &&
      typeof window !== 'undefined' &&
      window.location.port === '4173'
    ) {
      return {
        emailPassword: true,
        magicLink: true,
        supabaseConfigured: false,
        google: { configured: false, mode: 'unconfigured' },
        github: { configured: false, mode: 'unconfigured' },
      };
    }

    const res = await fetch(`${API_BASE}/auth/providers`, { credentials: 'include' });
    if (!res.ok) {
      throw new Error('Failed to load authentication providers');
    }
    return res.json();
  }

  async signIn(email: string, password: string, rememberMe = false): Promise<AuthSession> {
    const res = await fetch(`${API_BASE}/auth/sign-in`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password, rememberMe }),
    });

    if (!res.ok) {
      const problem = await res.json().catch(() => ({}));
      throw new Error(problem.detail || 'Sign in failed');
    }

    const data: AuthSession = await res.json();
    if (!data.twoFactorRequired) {
      this.persistSession(data);
    }
    return data;
  }

  async signUp(email: string, password: string, fullName: string): Promise<AuthSession> {
    const res = await fetch(`${API_BASE}/auth/sign-up`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password, fullName }),
    });

    if (!res.ok) {
      const problem = await res.json().catch(() => ({}));
      throw new Error(problem.detail || 'Sign up failed');
    }

    const data: AuthSession = await res.json();
    if (!data.requiresEmailConfirmation && data.accessToken) {
      this.persistSession(data);
    }
    return data;
  }

  async sendMagicLink(email: string): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE}/auth/magic-link`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email }),
    });

    if (!res.ok) {
      const problem = await res.json().catch(() => ({}));
      throw new Error(problem.detail || 'Failed to send sign-in link');
    }

    return res.json();
  }

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE}/auth/password-reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email }),
    });

    if (!res.ok) {
      const problem = await res.json().catch(() => ({}));
      throw new Error(problem.detail || 'Failed to send password reset link');
    }

    return res.json();
  }

  async updatePassword(password: string): Promise<{ message: string }> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (inMemoryAccessToken) {
      headers['Authorization'] = `Bearer ${inMemoryAccessToken}`;
    }
    const res = await fetch(`${API_BASE}/auth/password-update`, {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify({ password }),
    });

    if (!res.ok) {
      const problem = await res.json().catch(() => ({}));
      throw new Error(problem.detail || 'Failed to update password');
    }

    return res.json();
  }

  async updateProfile(updates: {
    fullName?: string;
    avatarUrl?: string;
    timezone?: string;
    preferredTheme?: 'dark' | 'light' | 'system';
  }): Promise<{ user: AuthUser }> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (inMemoryAccessToken) {
      headers['Authorization'] = `Bearer ${inMemoryAccessToken}`;
    }
    const res = await fetch(`${API_BASE}/auth/profile`, {
      method: 'PATCH',
      headers,
      credentials: 'include',
      body: JSON.stringify(updates),
    });

    if (!res.ok) {
      const problem = await res.json().catch(() => ({}));
      throw new Error(problem.detail || 'Failed to update profile');
    }

    const result: { user: AuthUser } = await res.json();
    if (typeof window !== 'undefined' && result.user) {
      localStorage.setItem(this.userKey, JSON.stringify(result.user));
    }
    return result;
  }

  getOAuthStartUrl(provider: 'google' | 'github', intent: 'login' | 'authorize' = 'login'): string {
    return `${API_BASE}/auth/oauth/${provider}?intent=${intent}`;
  }

  async exchangeOAuthCode(authCode: string): Promise<AuthSession> {
    const res = await fetch(`${API_BASE}/auth/oauth/exchange`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ authCode }),
    });

    if (!res.ok) {
      const problem = await res.json().catch(() => ({}));
      throw new Error(problem.detail || 'OAuth code exchange failed');
    }

    const data: AuthSession = await res.json();
    if (!data.twoFactorRequired) {
      this.persistSession(data);
    }
    return data;
  }

  async verifySupabaseSession(accessToken: string, refreshToken?: string): Promise<AuthSession> {
    const res = await fetch(`${API_BASE}/auth/supabase/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ accessToken, refreshToken }),
    });

    if (!res.ok) {
      const problem = await res.json().catch(() => ({}));
      throw new Error(problem.detail || 'Supabase session verification failed');
    }

    const data: AuthSession = await res.json();
    if (!data.twoFactorRequired) {
      this.persistSession(data);
    }
    return data;
  }

  async refreshSession(): Promise<AuthSession | null> {
    if (inMemoryRefreshPromise) return inMemoryRefreshPromise;
    inMemoryRefreshPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({}),
        });
        if (!res.ok) return null;
        const data: AuthSession = await res.json();
        this.persistSession(data);
        return data;
      } catch {
        return null;
      } finally {
        inMemoryRefreshPromise = null;
      }
    })();
    return inMemoryRefreshPromise;
  }

  async getBootstrapSession(): Promise<{
    authenticated: boolean;
    user: AuthUser | null;
    accessStatus: AccessStatus;
    membership: MembershipSummary | null;
  } | null> {
    const res = await fetch(`${API_BASE}/auth/session`, {
      credentials: 'include',
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.authenticated || !data?.user) {
      this.clearClientState();
      return {
        authenticated: false,
        user: null,
        accessStatus: 'approved',
        membership: null,
      };
    }
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.userKey, JSON.stringify(data.user));
      localStorage.setItem(
        this.accessKey,
        JSON.stringify({
          accessStatus: data.accessStatus ?? 'approved',
          membership: data.membership ?? null,
        }),
      );
    }
    return data;
  }

  async refreshMe(): Promise<{
    user: AuthUser;
    accessStatus: AccessStatus;
    membership: MembershipSummary | null;
  } | null> {
    const headers: Record<string, string> = {};
    if (inMemoryAccessToken) {
      headers['Authorization'] = `Bearer ${inMemoryAccessToken}`;
    }

    let res = await fetch(`${API_BASE}/auth/me`, {
      headers,
      credentials: 'include',
    });

    if (res.status === 401) {
      const rotated = await this.refreshSession();
      if (rotated) {
        const retryHeaders: Record<string, string> = {};
        if (inMemoryAccessToken) {
          retryHeaders['Authorization'] = `Bearer ${inMemoryAccessToken}`;
        }
        res = await fetch(`${API_BASE}/auth/me`, {
          headers: retryHeaders,
          credentials: 'include',
        });
      }
    }

    if (!res.ok) {
      if (res.status === 401) {
        this.clearClientState();
      }
      return null;
    }

    const data = await res.json();
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.userKey, JSON.stringify(data.user));
      localStorage.setItem(
        this.accessKey,
        JSON.stringify({
          accessStatus: data.accessStatus ?? 'approved',
          membership: data.membership ?? null,
        }),
      );
    }
    return data;
  }

  async challengeTwoFactor(
    pendingToken: string,
    token: string,
    rememberMe = false,
  ): Promise<AuthSession> {
    const res = await fetch(`${API_BASE}/auth/2fa/challenge`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ pendingToken, token, rememberMe }),
    });

    if (!res.ok) {
      const problem = await res.json().catch(() => ({}));
      throw new Error(problem.detail || 'Two-factor verification failed');
    }

    const data: AuthSession = await res.json();
    this.persistSession(data);
    return data;
  }

  async setupTwoFactor(): Promise<TwoFactorSetupResult> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (inMemoryAccessToken) {
      headers['Authorization'] = `Bearer ${inMemoryAccessToken}`;
    }
    const res = await fetch(`${API_BASE}/auth/2fa/setup`, {
      method: 'POST',
      headers,
      credentials: 'include',
    });

    if (!res.ok) {
      const problem = await res.json().catch(() => ({}));
      throw new Error(problem.detail || 'Failed to start two-factor setup');
    }

    return res.json();
  }

  async verifyTwoFactor(token: string): Promise<{ message: string }> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (inMemoryAccessToken) {
      headers['Authorization'] = `Bearer ${inMemoryAccessToken}`;
    }
    const res = await fetch(`${API_BASE}/auth/2fa/verify`, {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify({ token }),
    });

    if (!res.ok) {
      const problem = await res.json().catch(() => ({}));
      throw new Error(problem.detail || 'Two-factor verification failed');
    }

    return res.json();
  }

  async disableTwoFactor(token?: string): Promise<{ message: string }> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (inMemoryAccessToken) {
      headers['Authorization'] = `Bearer ${inMemoryAccessToken}`;
    }
    const res = await fetch(`${API_BASE}/auth/2fa/disable`, {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify({ token }),
    });

    if (!res.ok) {
      const problem = await res.json().catch(() => ({}));
      throw new Error(problem.detail || 'Failed to disable two-factor authentication');
    }

    return res.json();
  }

  async requestAccountDeletion(reason?: string): Promise<AccountDeletionRequest> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (inMemoryAccessToken) {
      headers['Authorization'] = `Bearer ${inMemoryAccessToken}`;
    }
    const res = await fetch(`${API_BASE}/auth/account/delete`, {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify({ reason }),
    });

    if (!res.ok) {
      const problem = await res.json().catch(() => ({}));
      throw new Error(problem.detail || 'Failed to request account deletion');
    }

    return res.json();
  }

  async cancelAccountDeletion(): Promise<{ message: string }> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (inMemoryAccessToken) {
      headers['Authorization'] = `Bearer ${inMemoryAccessToken}`;
    }
    const res = await fetch(`${API_BASE}/auth/account/delete/cancel`, {
      method: 'POST',
      headers,
      credentials: 'include',
    });

    if (!res.ok) {
      const problem = await res.json().catch(() => ({}));
      throw new Error(problem.detail || 'Failed to cancel account deletion');
    }

    return res.json();
  }

  clearClientState(): void {
    inMemoryAccessToken = null;
    if (typeof window === 'undefined') return;
    localStorage.removeItem('rexora_access_token');
    localStorage.removeItem(this.userKey);
    localStorage.removeItem(this.accessKey);
  }

  async signOut(): Promise<void> {
    this.clearClientState();
    try {
      await fetch(`${API_BASE}/auth/sign-out`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // ignore network failure during signOut
    }
  }
}

export const authService = new AuthService();
