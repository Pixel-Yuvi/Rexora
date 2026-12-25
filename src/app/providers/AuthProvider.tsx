'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  AccessStatus,
  AccountDeletionRequest,
  AuthSession,
  AuthUser,
  AutomationCapability,
  MembershipSummary,
  TwoFactorSetupResult,
  authService,
} from '@/services/auth';
import { DEFAULT_CAPABILITIES_BY_ROLE } from '@/mocks/team';

export type AuthMode = 'authenticated' | 'demo_sandbox' | 'unauthenticated';

interface AuthContextType {
  user: AuthUser | null;
  authMode: AuthMode;
  accessStatus: AccessStatus;
  membership: MembershipSummary | null;
  isAuthenticated: boolean;
  isOwnerOrAdmin: boolean;
  isLoading: boolean;
  hasCapability: (capability: AutomationCapability) => boolean;
  signIn: (email: string, password: string, rememberMe?: boolean) => Promise<AuthSession>;
  signUp: (email: string, password: string, fullName: string) => Promise<AuthSession>;
  sendMagicLink: (email: string) => Promise<{ message: string }>;
  requestPasswordReset: (email: string) => Promise<{ message: string }>;
  updatePassword: (password: string) => Promise<{ message: string }>;
  updateProfile: (updates: {
    fullName?: string;
    avatarUrl?: string;
    timezone?: string;
    preferredTheme?: 'dark' | 'luxury' | 'amoled' | 'light' | 'system';
  }) => Promise<void>;
  completeOAuthCode: (authCode: string) => Promise<AuthSession>;
  completeSupabaseSession: (accessToken: string, refreshToken?: string) => Promise<AuthSession>;
  refreshMembership: () => Promise<void>;
  enterDemoSandbox: () => void;
  signOut: () => Promise<void>;
  challengeTwoFactor: (
    pendingToken: string,
    token: string,
    rememberMe?: boolean,
  ) => Promise<AuthSession>;
  setupTwoFactor: () => Promise<TwoFactorSetupResult>;
  verifyTwoFactor: (token: string) => Promise<{ message: string }>;
  disableTwoFactor: (token?: string) => Promise<{ message: string }>;
  requestAccountDeletion: (reason?: string) => Promise<AccountDeletionRequest>;
  cancelAccountDeletion: () => Promise<{ message: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const SANDBOX_STORAGE_KEY = 'rexora_sandbox_active';

const SANDBOX_USER: AuthUser = {
  id: '11111111-1111-1111-1111-111111111111',
  email: 'owner@example.com',
  fullName: 'Demo Owner (Sandbox)',
  avatarUrl:
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80',
  provider: 'email',
};

const SANDBOX_MEMBERSHIP: MembershipSummary = {
  workspaceId: 'ws_summit',
  workspaceName: 'Summit Agency',
  workspaceSlug: 'summit-agency',
  role: 'owner',
  status: 'approved',
  permissions: { ...DEFAULT_CAPABILITIES_BY_ROLE.owner },
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>('unauthenticated');
  const [accessStatus, setAccessStatus] = useState<AccessStatus>('approved');
  const [membership, setMembership] = useState<MembershipSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const applySession = useCallback((session: AuthSession) => {
    try {
      sessionStorage.removeItem(SANDBOX_STORAGE_KEY);
    } catch {
      // ignore
    }
    setUser(session.user);
    setAuthMode('authenticated');
    setAccessStatus(session.accessStatus ?? 'approved');
    setMembership(session.membership ?? null);
  }, []);

  const refreshMembership = useCallback(async () => {
    const refreshed = await authService.refreshMe();
    if (refreshed) {
      setUser(refreshed.user);
      setAuthMode('authenticated');
      setAccessStatus(refreshed.accessStatus);
      setMembership(refreshed.membership);
    } else {
      setUser(null);
      setAuthMode('unauthenticated');
      setMembership(null);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const bootstrapSession = async () => {
      // Purge any legacy forged localStorage token if left behind
      if (
        typeof window !== 'undefined' &&
        localStorage.getItem('rexora_access_token') === 'demo-token-active-session'
      ) {
        authService.clearClientState();
      }

      const isSandbox =
        typeof window !== 'undefined' && sessionStorage.getItem(SANDBOX_STORAGE_KEY) === '1';

      if (isSandbox) {
        if (!active) return;
        setUser(SANDBOX_USER);
        setAuthMode('demo_sandbox');
        setAccessStatus('approved');
        setMembership(SANDBOX_MEMBERSHIP);
        setIsLoading(false);
        return;
      }

      // Restore authenticated session cleanly via GET /auth/session (no 401 noise on unauthenticated visits)
      try {
        const sessionInfo = await authService.getBootstrapSession();
        if (!active) return;
        if (sessionInfo?.authenticated && sessionInfo.user) {
          setUser(sessionInfo.user);
          setAuthMode('authenticated');
          setAccessStatus(sessionInfo.accessStatus);
          setMembership(sessionInfo.membership);
        } else {
          setUser(null);
          setAuthMode('unauthenticated');
          setMembership(null);
        }
      } catch {
        if (!active) return;
        // Fail closed on verification error: never trust writable localStorage cache as authenticated
        authService.clearClientState();
        setUser(null);
        setAuthMode('unauthenticated');
        setMembership(null);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    bootstrapSession();
    return () => {
      active = false;
    };
  }, []);

  const signIn = async (
    email: string,
    password: string,
    rememberMe = false,
  ): Promise<AuthSession> => {
    setIsLoading(true);
    try {
      const session = await authService.signIn(email, password, rememberMe);
      if (!session.twoFactorRequired) {
        applySession(session);
      }
      return session;
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (
    email: string,
    password: string,
    fullName: string,
  ): Promise<AuthSession> => {
    setIsLoading(true);
    try {
      const session = await authService.signUp(email, password, fullName);
      if (!session.requiresEmailConfirmation && session.accessToken) {
        applySession(session);
      }
      return session;
    } finally {
      setIsLoading(false);
    }
  };

  const sendMagicLink = async (email: string) => {
    setIsLoading(true);
    try {
      return await authService.sendMagicLink(email);
    } finally {
      setIsLoading(false);
    }
  };

  const requestPasswordReset = async (email: string) => {
    setIsLoading(true);
    try {
      return await authService.requestPasswordReset(email);
    } finally {
      setIsLoading(false);
    }
  };

  const updatePassword = async (password: string) => {
    setIsLoading(true);
    try {
      return await authService.updatePassword(password);
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (updates: {
    fullName?: string;
    avatarUrl?: string;
    timezone?: string;
    preferredTheme?: 'dark' | 'luxury' | 'amoled' | 'light' | 'system';
  }) => {
    const res = await authService.updateProfile(updates);
    if (res.user) {
      setUser(res.user);
    }
  };

  const completeOAuthCode = useCallback(
    async (authCode: string): Promise<AuthSession> => {
      setIsLoading(true);
      try {
        const session = await authService.exchangeOAuthCode(authCode);
        if (!session.twoFactorRequired) {
          applySession(session);
        }
        return session;
      } finally {
        setIsLoading(false);
      }
    },
    [applySession],
  );

  const completeSupabaseSession = useCallback(
    async (accessToken: string, refreshToken?: string): Promise<AuthSession> => {
      setIsLoading(true);
      try {
        const session = await authService.verifySupabaseSession(accessToken, refreshToken);
        if (!session.twoFactorRequired) {
          applySession(session);
        }
        return session;
      } finally {
        setIsLoading(false);
      }
    },
    [applySession],
  );

  const enterDemoSandbox = () => {
    authService.clearClientState();
    try {
      sessionStorage.setItem(SANDBOX_STORAGE_KEY, '1');
    } catch {
      // ignore
    }
    setUser(SANDBOX_USER);
    setAuthMode('demo_sandbox');
    setAccessStatus('approved');
    setMembership(SANDBOX_MEMBERSHIP);
  };

  const challengeTwoFactor = async (
    pendingToken: string,
    token: string,
    rememberMe = false,
  ): Promise<AuthSession> => {
    setIsLoading(true);
    try {
      const session = await authService.challengeTwoFactor(pendingToken, token, rememberMe);
      applySession(session);
      return session;
    } finally {
      setIsLoading(false);
    }
  };

  const setupTwoFactor = async () => {
    setIsLoading(true);
    try {
      return await authService.setupTwoFactor();
    } finally {
      setIsLoading(false);
    }
  };

  const verifyTwoFactor = async (token: string) => {
    setIsLoading(true);
    try {
      return await authService.verifyTwoFactor(token);
    } finally {
      setIsLoading(false);
    }
  };

  const disableTwoFactor = async (token?: string) => {
    setIsLoading(true);
    try {
      return await authService.disableTwoFactor(token);
    } finally {
      setIsLoading(false);
    }
  };

  const requestAccountDeletion = async (reason?: string) => {
    setIsLoading(true);
    try {
      return await authService.requestAccountDeletion(reason);
    } finally {
      setIsLoading(false);
    }
  };

  const cancelAccountDeletion = async () => {
    setIsLoading(true);
    try {
      return await authService.cancelAccountDeletion();
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    try {
      sessionStorage.removeItem(SANDBOX_STORAGE_KEY);
    } catch {
      // ignore
    }
    setUser(null);
    setAuthMode('unauthenticated');
    setAccessStatus('approved');
    setMembership(null);
    await authService.signOut();
  };

  const hasCapability = useCallback(
    (capability: AutomationCapability): boolean => {
      if (authMode === 'demo_sandbox') return true;
      if (!membership) return false;
      if (membership.role === 'owner') return true;
      return Boolean(membership.permissions?.[capability]);
    },
    [authMode, membership],
  );

  const isOwnerOrAdmin =
    authMode === 'demo_sandbox' ||
    membership?.role === 'owner' ||
    membership?.role === 'admin' ||
    Boolean(membership?.permissions?.admin_control);

  return (
    <AuthContext.Provider
      value={{
        user,
        authMode,
        accessStatus,
        membership,
        isAuthenticated: !!user,
        isOwnerOrAdmin,
        isLoading,
        hasCapability,
        signIn,
        signUp,
        sendMagicLink,
        requestPasswordReset,
        updatePassword,
        updateProfile,
        completeOAuthCode,
        completeSupabaseSession,
        refreshMembership,
        enterDemoSandbox,
        signOut,
        challengeTwoFactor,
        setupTwoFactor,
        verifyTwoFactor,
        disableTwoFactor,
        requestAccountDeletion,
        cancelAccountDeletion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
