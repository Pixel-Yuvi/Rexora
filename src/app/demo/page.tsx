import type { Metadata } from 'next';
import { Suspense } from 'react';
import { DemoRedirect } from './DemoRedirect';

export const metadata: Metadata = {
  title: 'Live demo — Rexora',
  description:
    'Enter the isolated Rexora sandbox workspace with sample data. No sign-up or card required.',
};

export default function DemoPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[70vh] items-center justify-center text-sm text-[#98A2B3]">
          Opening the sandbox workspace…
        </main>
      }
    >
      <DemoRedirect />
    </Suspense>
  );
}
