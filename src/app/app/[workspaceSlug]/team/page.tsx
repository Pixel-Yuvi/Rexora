import type { Metadata } from 'next';
import { Suspense } from 'react';
import { TeamPage } from '@/features/team/TeamPage';

export const metadata: Metadata = {
  title: 'Team & access',
};

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-xs font-mono text-muted">Loading module...</div>}>
      <TeamPage />
    </Suspense>
  );
}
