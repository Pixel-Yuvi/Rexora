import type { Metadata } from 'next';
import { ErrorPage } from '@/components/ui/ErrorPage';

export const metadata: Metadata = {
  title: 'Page not found',
};

export default function Error404() {
  return (
    <ErrorPage
      code="404"
      title="Route not found"
      message="The workspace path you requested does not exist or has moved. Check the URL, or return to your workspace overview."
    />
  );
}

