'use client';

import { ErrorPage } from '@/components/ui/ErrorPage';

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorPage
      code="500"
      title="Something went wrong"
      message="An unexpected error interrupted this view. Your workspace data is untouched — try again, or return to your workspace overview."
      detail={error.digest ? `${error.message} · digest ${error.digest}` : error.message}
      onRetry={reset}
    />
  );
}
