import { Suspense } from 'react';
import { ChatPage } from '@/features/chat/ChatPage';

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-xs font-mono text-muted">Loading module...</div>}>
      <ChatPage />
    </Suspense>
  );
}
