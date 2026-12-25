import { Skeleton, SkeletonPageHeader } from '@/components/ui/skeleton';

export default function CalendarLoading() {
  return (
    <div role="status" aria-label="Loading calendar" className="space-y-6">
      <SkeletonPageHeader />
      <div className="grid grid-cols-7 gap-2">
        {Array.from({ length: 7 }).map((_, idx) => (
          <Skeleton key={idx} className="h-7 rounded-md" />
        ))}
        {Array.from({ length: 28 }).map((_, idx) => (
          <Skeleton key={idx} className="h-24 rounded-lg" />
        ))}
      </div>
    </div>
  );
}
