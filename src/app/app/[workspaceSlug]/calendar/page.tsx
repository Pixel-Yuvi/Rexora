import { Suspense } from 'react';
import { CalendarPage } from '@/features/calendar/CalendarPage';

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-xs font-mono text-muted">Loading module...</div>}>
      <CalendarPage />
    </Suspense>
  );
}
