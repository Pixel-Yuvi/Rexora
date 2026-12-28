import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SettingsPage } from '@/features/settings/SettingsPage';

export const metadata: Metadata = {
  title: 'Settings',
};

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-xs font-mono text-muted">Loading module...</div>}>
      <SettingsPage />
    </Suspense>
  );
}
