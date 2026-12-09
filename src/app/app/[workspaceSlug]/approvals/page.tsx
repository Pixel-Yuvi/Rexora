import { Suspense } from 'react';
import { ApprovalsPage } from '@/features/approvals/ApprovalsPage';

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-xs font-mono text-muted">Loading module...</div>}>
      <ApprovalsPage />
    </Suspense>
  );
}
