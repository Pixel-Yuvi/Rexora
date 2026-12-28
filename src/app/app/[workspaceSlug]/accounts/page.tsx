import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AccountsPage } from '@/features/accounts/AccountsPage';

export const metadata: Metadata = {
  title: 'Connected accounts',
};

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-xs font-mono text-muted">Loading module...</div>}>
      <AccountsPage />
    </Suspense>
  );
}
