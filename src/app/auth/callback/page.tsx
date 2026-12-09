import { Suspense } from 'react';
import { AuthCallbackPage } from '@/features/auth/AuthCallbackPage';

export default function AuthCallbackRoutePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background text-foreground flex items-center justify-center text-xs font-mono text-muted">
          Verifying session...
        </div>
      }
    >
      <AuthCallbackPage />
    </Suspense>
  );
}
