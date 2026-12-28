import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ChatPage } from '@/features/chat/ChatPage';

export const metadata: Metadata = {
  title: 'Chat',
};

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-xs font-mono text-muted">Loading module...</div>}>
      <ChatPage />
    </Suspense>
  );
}
