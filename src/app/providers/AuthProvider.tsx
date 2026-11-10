import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService, AuthUser } from '@/services/auth';

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = authService.getCurrentUser();
    const storedToken = authService.getAccessToken();
    if (storedUser && storedToken) {
      setUser(storedUser);
    } else {
      // Seed consistent demo session with valid mock token
      const demoUser: AuthUser = {
        id: '11111111-1111-1111-1111-111111111111',
        email: 'yuvraj@rexora.io',
        fullName: 'Yuvraj Verma',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80',
      };
      setUser(demoUser);
      localStorage.setItem('rexora_user', JSON.stringify(demoUser));
      if (!storedToken) {
        localStorage.setItem('rexora_access_token', 'demo-token-active-session');
      }
    }
    setIsLoading(false);
  }, []);

  const signIn = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const session = await authService.signIn(email, password);
      setUser(session.user);
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    setIsLoading(true);
    try {
      const session = await authService.signUp(email, password, fullName);
      setUser(session.user);
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = () => {
    authService.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        signIn,
        signUp,
        signOut,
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
