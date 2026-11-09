import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
      <div className="max-w-md w-full p-8 rounded-2xl border border-border bg-surface text-center shadow-xl space-y-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary mx-auto border border-primary/20">
          <Compass className="h-7 w-7" />
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
          404 — Screen Not Found
        </h1>

        <p className="text-sm text-muted leading-relaxed">
          The requested route does not exist or you do not have permission to access it in this workspace.
        </p>

        <div className="pt-4 flex justify-center">
          <Link to="/">
            <Button size="sm" className="gap-2">
              <Home className="h-3.5 w-3.5" />
              Return to Operations Cockpit
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
