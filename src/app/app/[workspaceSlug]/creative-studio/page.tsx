'use client';

import dynamic from 'next/dynamic';

const LazyCreativeStudioPage = dynamic(
  () => import('@/features/creative/CreativeStudioPage').then((mod) => mod.CreativeStudioPage),
  {
    ssr: false,
    loading: () => (
      <div className="p-6 rounded-2xl border border-border bg-surface text-xs font-mono text-muted">
        Loading Rexora Creative Studio &amp; WebCodecs engine...
      </div>
    ),
  },
);

export default function Page() {
  return <LazyCreativeStudioPage />;
}
