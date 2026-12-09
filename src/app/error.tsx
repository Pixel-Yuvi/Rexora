'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl border border-border bg-surface p-6 space-y-4">
        <div className="text-xs font-mono text-danger">Runtime Error</div>
        <h1 className="font-heading text-lg font-semibold">Something went wrong</h1>
        <p className="text-xs font-mono text-muted break-words">{error.message}</p>
        <div className="flex items-center gap-2 pt-2">
          <Button size="sm" onClick={reset}>
            Try again
          </Button>
          <Link href="/login">
            <Button size="sm" variant="outline">
              Return to Sign In
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
