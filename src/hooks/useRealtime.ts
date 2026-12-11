'use client';

import { useEffect, useRef, useCallback } from 'react';

export interface RealtimeSubscriptionOptions<T = unknown> {
  channelName: string;
  event: string;
  callback: (payload: T) => void;
  enabled?: boolean;
}

/**
 * Universal hook for subscribing to real-time events.
 * Ensures zero memory leaks by strictly unmounting and clearing channel listeners.
 */
export function useRealtime<T = unknown>({
  channelName,
  event,
  callback,
  enabled = true,
}: RealtimeSubscriptionOptions<T>) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  const handleMessage = useCallback(
    (e: CustomEvent) => {
      if (e.detail?.channel === channelName && e.detail?.event === event) {
        callbackRef.current(e.detail.payload as T);
      }
    },
    [channelName, event],
  );

  useEffect(() => {
    if (!enabled) return;

    // Listen to local window broadcast bus (shared across tabs and components)
    const listener = (eventObj: Event) => handleMessage(eventObj as CustomEvent);
    window.addEventListener('rexora:realtime', listener);

    return () => {
      window.removeEventListener('rexora:realtime', listener);
    };
  }, [channelName, event, enabled, handleMessage]);
}

/**
 * Dispatches an event across the real-time simulation bus.
 */
export function emitRealtimeEvent(channel: string, event: string, payload: unknown) {
  const customEvent = new CustomEvent('rexora:realtime', {
    detail: { channel, event, payload, timestamp: Date.now() },
  });
  window.dispatchEvent(customEvent);
}
