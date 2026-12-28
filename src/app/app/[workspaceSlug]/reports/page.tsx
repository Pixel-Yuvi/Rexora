import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ReportsPage } from '@/features/reports/ReportsPage';

export const metadata: Metadata = {
  title: 'Reports',
};

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-xs font-mono text-muted">Loading module...</div>}>
      <ReportsPage />
    </Suspense>
  );
}
