import { SkeletonEditor, SkeletonPageHeader } from '@/components/ui/skeleton';

export default function StudioLoading() {
  return (
    <div role="status" aria-label="Loading content studio" className="space-y-6">
      <SkeletonPageHeader />
      <SkeletonEditor />
    </div>
  );
}
