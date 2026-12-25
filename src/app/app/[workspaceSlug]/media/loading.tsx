import { SkeletonMediaGrid, SkeletonPageHeader } from '@/components/ui/skeleton';

export default function MediaLoading() {
  return (
    <div role="status" aria-label="Loading media library" className="space-y-6">
      <SkeletonPageHeader />
      <SkeletonMediaGrid count={8} />
    </div>
  );
}
