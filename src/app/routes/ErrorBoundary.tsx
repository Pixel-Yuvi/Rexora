import React from 'react';
import { useRouteError, isRouteErrorResponse, Link } from 'react-router-dom';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const ErrorBoundary: React.FC = () => {
  const error = useRouteError();

  let errorMessage = 'An unexpected application error occurred.';
  let statusCode = 500;

  if (isRouteErrorResponse(error)) {
    statusCode = error.status;
    errorMessage = error.statusText || error.data?.message || errorMessage;
  } else if (error instanceof Error) {
    errorMessage = error.message;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
      <div className="max-w-md w-full p-8 rounded-2xl border border-danger/40 bg-surface-elevated text-center shadow-2xl space-y-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-danger/10 text-danger mx-auto border border-danger/20">
          <AlertCircle className="h-7 w-7" />
        </div>

        <h1 className="text-xl font-bold tracking-tight text-foreground">
          System Boundary Intercept
        </h1>

        <p className="text-xs text-muted leading-relaxed font-mono">
          [RFC 7807 Error Code: {statusCode}]
        </p>
        <p className="text-sm text-foreground/80">{errorMessage}</p>

        <div className="flex items-center justify-center gap-3 pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.location.reload()}
            className="gap-2"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reload Application
          </Button>
          <Link to="/">
            <Button size="sm" className="gap-2">
              <Home className="h-3.5 w-3.5" />
              Return Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
