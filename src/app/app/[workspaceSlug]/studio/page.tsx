import { Suspense } from 'react';
import { ContentStudioPage } from '@/features/content/ContentStudioPage';

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-xs font-mono text-muted">Loading module...</div>}>
      <ContentStudioPage />
    </Suspense>
  );
}
