import { Suspense } from 'react';
import { ActivityLogPage } from '@/features/activity/ActivityLogPage';

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-xs font-mono text-muted">Loading module...</div>}>
      <ActivityLogPage />
    </Suspense>
  );
}
