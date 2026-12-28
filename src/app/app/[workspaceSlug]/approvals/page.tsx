import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ApprovalsPage } from '@/features/approvals/ApprovalsPage';

export const metadata: Metadata = {
  title: 'Approvals',
};

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-xs font-mono text-muted">Loading module...</div>}>
      <ApprovalsPage />
    </Suspense>
  );
}
