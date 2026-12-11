import { Suspense } from 'react';
import type { Metadata } from 'next';
import { LoginPage } from '@/features/auth/LoginPage';

export const metadata: Metadata = {
  title: 'Sign in — Rexora',
  robots: { index: false, follow: false },
};

export default function LoginRoutePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background text-foreground flex items-center justify-center text-xs font-mono text-muted">
          Loading access gate...
        </div>
      }
    >
      <LoginPage />
    </Suspense>
  );
}
