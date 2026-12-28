import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ContentStudioPage } from '@/features/content/ContentStudioPage';

export const metadata: Metadata = {
  title: 'Content studio',
};

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-xs font-mono text-muted">Loading module...</div>}>
      <ContentStudioPage />
    </Suspense>
  );
}
