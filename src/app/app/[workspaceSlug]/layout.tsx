import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { AppShellLayout } from '@/app/layouts/AppShellLayout';
import { getServerSessionPresence } from '@/lib/server-auth';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// When live Supabase credentials exist, the workspace is a private area and the
// server rejects sessionless requests. Without credentials the app runs as the
// public demo workspace, which only ever renders labelled sample data.
const isAuthConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

export default async function WorkspaceShellLayout({ children }: { children: ReactNode }) {
  if (isAuthConfigured) {
    const { hasSessionCookie } = await getServerSessionPresence();
    if (!hasSessionCookie) redirect('/login');
  }

  return <AppShellLayout>{children}</AppShellLayout>;
}
