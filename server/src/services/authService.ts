import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { AuthUser } from '../types/auth.js';
import { UnauthorizedError, ConflictError } from '../utils/problemDetails.js';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: AuthUser;
}

// Pre-computed bcrypt hash for 'password123' with 10 salt rounds
const DEFAULT_PASSWORD_HASH = bcrypt.hashSync('password123', 10);

export class AuthService {
  // Deterministic registered users for dev/test
  private users: Array<AuthUser & { passwordHash: string }> = [
    {
      id: '11111111-1111-1111-1111-111111111111',
      email: 'yuvraj@rexora.io',
      fullName: 'Yuvraj Verma',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80',
      passwordHash: DEFAULT_PASSWORD_HASH,
    },
    {
      id: '22222222-2222-2222-2222-222222222222',
      email: 'elena@rexora.io',
      fullName: 'Elena Rostova',
      avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=160&q=80',
      passwordHash: DEFAULT_PASSWORD_HASH,
    },
    {
      id: '33333333-3333-3333-3333-333333333333',
      email: 'marcus@rexora.io',
      fullName: 'Marcus Vance',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80',
      passwordHash: DEFAULT_PASSWORD_HASH,
    },
    {
      id: '44444444-4444-4444-4444-444444444444',
      email: 'priya@rexora.io',
      fullName: 'Priya Patel',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=80',
      passwordHash: DEFAULT_PASSWORD_HASH,
    },
  ];

  generateAccessToken(user: AuthUser, expiresInSeconds = 86400): string {
    return jwt.sign(
      {
        sub: user.id,
        email: user.email,
        user_metadata: {
          full_name: user.fullName,
          avatar_url: user.avatarUrl,
        },
        aud: 'authenticated',
        role: 'authenticated',
      },
      env.SUPABASE_JWT_SECRET,
      { expiresIn: expiresInSeconds }
    );
  }

  generateRefreshToken(userId: string): string {
    return jwt.sign({ sub: userId, type: 'refresh' }, env.SUPABASE_JWT_SECRET, {
      expiresIn: 30 * 86400,
    });
  }

  async signIn(email: string, password: string): Promise<AuthTokens> {
    const user = this.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      throw new UnauthorizedError('Invalid email or password credentials provided');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password credentials provided');
    }

    const authUser: AuthUser = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      avatarUrl: user.avatarUrl,
    };

    return {
      accessToken: this.generateAccessToken(authUser),
      refreshToken: this.generateRefreshToken(authUser.id),
      expiresIn: 86400,
      user: authUser,
    };
  }

  async signUp(email: string, password: string, fullName: string): Promise<AuthTokens> {
    const existing = this.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      throw new ConflictError(`User account with email '${email}' already exists.`);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser: AuthUser & { passwordHash: string } = {
      id: crypto.randomUUID(),
      email,
      fullName,
      passwordHash,
    };

    this.users.push(newUser);

    const authUser: AuthUser = {
      id: newUser.id,
      email: newUser.email,
      fullName: newUser.fullName,
    };

    return {
      accessToken: this.generateAccessToken(authUser),
      refreshToken: this.generateRefreshToken(authUser.id),
      expiresIn: 86400,
      user: authUser,
    };
  }

  async getUserById(userId: string): Promise<AuthUser | null> {
    const u = this.users.find((user) => user.id === userId);
    if (!u) return null;
    return {
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      avatarUrl: u.avatarUrl,
    };
  }
}

export const authService = new AuthService();
