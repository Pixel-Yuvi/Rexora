import type { Metadata } from 'next';
import { Suspense } from 'react';
import { OverviewPage } from '@/features/overview/OverviewPage';

export const metadata: Metadata = {
  title: 'Overview',
};

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-xs font-mono text-muted">Loading module...</div>}>
      <OverviewPage />
    </Suspense>
  );
}
