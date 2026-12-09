import { Suspense } from 'react';
import { AdminControlPage } from '@/features/admin/AdminControlPage';

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-xs font-mono text-muted">Loading module...</div>}>
      <AdminControlPage />
    </Suspense>
  );
}
