import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Creative studio',
};

export default function CreativeStudioRouteLayout({ children }: { children: ReactNode }) {
  return children;
}
