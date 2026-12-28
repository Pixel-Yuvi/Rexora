import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PostsPage } from '@/features/content/PostsPage';

export const metadata: Metadata = {
  title: 'Posts',
};

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-xs font-mono text-muted">Loading module...</div>}>
      <PostsPage />
    </Suspense>
  );
}
