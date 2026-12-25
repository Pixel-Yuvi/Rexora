import { SkeletonPageHeader, SkeletonTable } from '@/components/ui/skeleton';

export default function PostsLoading() {
  return (
    <div role="status" aria-label="Loading posts" className="space-y-6">
      <SkeletonPageHeader />
      <SkeletonTable rows={6} columns={5} />
    </div>
  );
}
