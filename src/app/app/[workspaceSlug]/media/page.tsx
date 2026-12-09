import { Suspense } from 'react';
import { MediaLibraryPage } from '@/features/media/MediaLibraryPage';

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-xs font-mono text-muted">Loading module...</div>}>
      <MediaLibraryPage />
    </Suspense>
  );
}
