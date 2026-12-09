import type { ReactNode } from 'react';
import { AppShellLayout } from '@/app/layouts/AppShellLayout';
import { getServerSessionPresence } from '@/lib/server-auth';

export default async function WorkspaceShellLayout({ children }: { children: ReactNode }) {
  // Inspect SSR HTTP-only cookie presence safely on server before client hydration gate
  await getServerSessionPresence();
  return <AppShellLayout>{children}</AppShellLayout>;
}
