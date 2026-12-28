import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CalendarPage } from '@/features/calendar/CalendarPage';

export const metadata: Metadata = {
  title: 'Calendar',
};

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-xs font-mono text-muted">Loading module...</div>}>
      <CalendarPage />
    </Suspense>
  );
}
