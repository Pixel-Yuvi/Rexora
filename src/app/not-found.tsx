import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl border border-border bg-surface p-6 text-center space-y-4">
        <div className="text-xs font-mono text-muted">404</div>
        <h1 className="font-heading text-xl font-semibold tracking-tight">Route not found</h1>
        <p className="text-xs text-muted leading-relaxed">
          The workspace path you requested does not exist or has moved.
        </p>
        <div className="flex items-center justify-center gap-2 pt-2">
          <Link href="/app/summit-agency/overview">
            <Button size="sm">Return to Workspace</Button>
          </Link>
          <Link href="/login">
            <Button size="sm" variant="outline">
              Sign In
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
