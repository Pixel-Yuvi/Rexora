import { SkeletonChart, SkeletonPageHeader, SkeletonStatGrid } from '@/components/ui/skeleton';

export default function AnalyticsLoading() {
  return (
    <div role="status" aria-label="Loading analytics" className="space-y-6">
      <SkeletonPageHeader />
      <SkeletonStatGrid count={4} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <SkeletonChart className="lg:col-span-7" height="h-[300px]" />
        <SkeletonChart className="lg:col-span-5" height="h-[300px]" />
      </div>
    </div>
  );
}
