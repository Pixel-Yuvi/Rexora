import { Suspense } from 'react';
import { CreativeStudioPage } from '@/features/creative/CreativeStudioPage';

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-xs font-mono text-muted">Loading module...</div>}>
      <CreativeStudioPage />
    </Suspense>
  );
}
