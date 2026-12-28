import type { Metadata } from 'next';
import { Suspense } from 'react';
import { NotificationsPage } from '@/features/notifications/NotificationsPage';

export const metadata: Metadata = {
  title: 'Notifications',
};

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-xs font-mono text-muted">Loading module...</div>}>
      <NotificationsPage />
    </Suspense>
  );
}
