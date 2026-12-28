import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AdminControlPage } from '@/features/admin/AdminControlPage';

export const metadata: Metadata = {
  title: 'Admin control',
};

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-xs font-mono text-muted">Loading module...</div>}>
      <AdminControlPage />
    </Suspense>
  );
}
