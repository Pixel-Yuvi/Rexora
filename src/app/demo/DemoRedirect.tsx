'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

const DEFAULT_TARGET = '/app/summit-agency/overview';

function safeTarget(raw: string | null): string {
  if (!raw) return DEFAULT_TARGET;
  // Only allow same-app workspace paths so `next` can never redirect off-site.
  if (!/^\/app\/[a-z0-9-]+\/[a-z0-9-]+$/i.test(raw)) return DEFAULT_TARGET;
  return raw;
}

/**
 * Enters the isolated sandbox workspace. The AuthProvider recognises the
 * `rexora_sandbox_active` session flag and serves the sample Summit Agency
 * workspace without any backend session.
 */
export function DemoRedirect() {
  const params = useSearchParams();
  const [target] = useState(() => safeTarget(params.get('next')));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    try {
      window.sessionStorage.setItem('rexora_sandbox_active', '1');
      // Full document navigation so AuthProvider re-bootstraps and reads the
      // sandbox flag before any protected layout mounts. A client-side
      // router.replace can race the in-flight session bootstrap from /demo,
      // which then overwrites demo_sandbox with unauthenticated -> /login.
      window.location.replace(target);
    } catch {
      setFailed(true);
    }
  }, [target]);

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-400/30 border-t-emerald-400" />
      <h1 className="mt-6 font-heading text-2xl font-semibold tracking-[-0.02em] text-[#F2F5F7]">
        Opening the sandbox workspace…
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#98A2B3]">
        Sample data only. Nothing is published and no account is created.
      </p>
      {failed && (
        <div className="mt-6 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-100">
          Your browser blocked session storage, so the sandbox cannot start automatically.{' '}
          <Link href="/login" className="underline">
            Continue from the sign-in page
          </Link>
          .
        </div>
      )}
    </main>
  );
}
