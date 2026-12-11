'use client';

import React, { useEffect, useRef, useState } from 'react';
import { animate } from 'animejs';
import { Check, Copy, CornerDownLeft, Sparkles, Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { prefersReducedMotion } from '@/lib/motion';

interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  tone?: string;
}

interface StudioAssistantPanelProps {
  activeTone: 'launch' | 'executive' | 'punchy' | 'educational';
  currentCaption: string;
  onApplyCaption: (nextText: string) => void;
  onAdaptAll: () => void;
}

/**
 * Assistant-UI inspired Thread & Composer workflow for Content Studio.
 * Keeps thread history focused with single-click Apply, Copy, and Enter-to-send shortcuts.
 */
export const StudioAssistantPanel: React.FC<StudioAssistantPanelProps> = ({
  activeTone,
  currentCaption,
  onApplyCaption,
  onAdaptAll,
}) => {
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      tone: activeTone,
      content:
        'Describe the angle or audience you are targeting. I will draft a scroll-stopping hook calibrated to your active channel limits.',
    },
  ]);
  const [prompt, setPrompt] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const threadEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = threadEndRef.current;
    if (!el) return;
    const anim = animate(el, {
      opacity: [0.4, 1],
      translateY: [6, 0],
      duration: 160,
      ease: 'outCubic',
    });
    return () => {
      anim.pause();
    };
  }, [messages.length]);

  const generateDraftFromPrompt = (userPrompt: string) => {
    const cleanPrompt = userPrompt.trim();
    const baseTopic =
      cleanPrompt || currentCaption.split(/[.!?]/)[0]?.trim() || 'your next product release';
    const openers: Record<typeof activeTone, string> = {
      launch: `Out now: ${baseTopic}. Engineered locally with zero upload delay so your team ships first.`,
      executive: `Operational brief on ${baseTopic}: streamlined approvals, scoped tokens, and measurable retention across feeds.`,
      punchy: `Stop stalling on rough cuts. ${baseTopic} — trimmed on-device and ready in seconds.`,
      educational: `3 workflow lessons from ${baseTopic}: tighten the first 2.5 seconds, lock safe-zone captions, and schedule peak windows.`,
    };
    return openers[activeTone];
  };

  const handleSend = async () => {
    const trimmed = prompt.trim();
    if (!trimmed) return;
    const userMsg: AssistantMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: trimmed,
    };
    setMessages((prev) => [...prev.slice(-5), userMsg]);
    setPrompt('');

    let draft = generateDraftFromPrompt(trimmed);
    try {
      const response = await fetch('/api/v1/ai/free-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: trimmed,
          tone: activeTone,
          contextCaption: currentCaption,
        }),
        signal: AbortSignal.timeout(6500),
      });
      if (response.ok) {
        const json = (await response.json()) as { data?: { reply?: string } };
        const liveReply = json?.data?.reply?.trim();
        if (liveReply) {
          draft = liveReply;
        }
      }
    } catch {
      // Deterministic local heuristic draft already initialized above.
    }

    const assistantMsg: AssistantMessage = {
      id: `a_${Date.now() + 1}`,
      role: 'assistant',
      tone: activeTone,
      content: draft,
    };
    setMessages((prev) => [...prev.slice(-5), assistantMsg]);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="rounded-xl border border-border bg-surface-elevated/50 overflow-hidden">
      <div className="px-3.5 py-2.5 border-b border-border/70 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          <span>Studio Draft Assistant</span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/25">
            Free AI · No Login
          </span>
          <span className="text-[11px] font-mono text-muted capitalize">({activeTone})</span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onAdaptAll}
          className="h-6 px-2 text-[11px] gap-1 text-primary"
        >
          <Wand2 className="w-3 h-3" />
          <span>Sync Channels</span>
        </Button>
      </div>

      {/* Thread Messages */}
      <div className="max-h-44 overflow-y-auto px-3.5 py-2.5 space-y-2.5 divide-y divide-border/40">
        {messages.map((msg, idx) => (
          <div
            key={msg.id}
            ref={idx === messages.length - 1 ? threadEndRef : null}
            className={idx > 0 ? 'pt-2.5 space-y-1.5' : 'space-y-1.5'}
          >
            <div className="flex items-center justify-between text-[11px] font-mono text-muted">
              <span>{msg.role === 'user' ? 'You' : 'Assistant'}</span>
              {msg.role === 'assistant' && msg.id !== 'welcome' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(msg.id, msg.content)}
                    className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
                  >
                    {copiedId === msg.id ? (
                      <Check className="w-3 h-3 text-success" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onApplyCaption(msg.content)}
                    className="text-primary font-semibold hover:underline"
                  >
                    Apply to Editor
                  </button>
                </div>
              )}
            </div>
            <p className="text-xs text-foreground leading-relaxed">{msg.content}</p>
          </div>
        ))}
      </div>

      {/* Keyboard-Accessible Composer Input */}
      <div className="p-2.5 border-t border-border/70 bg-background/60 flex items-center gap-2">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Ask assistant to rewrite or hook an angle (Enter to draft)..."
          aria-label="Drafting assistant prompt"
          className="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted focus:outline-none px-1.5 py-1"
        />
        <Button
          type="button"
          size="sm"
          onClick={handleSend}
          disabled={!prompt.trim()}
          className="h-7 px-2.5 text-xs gap-1 shrink-0"
        >
          <span>Draft</span>
          <CornerDownLeft className="w-3 h-3" />
        </Button>
      </div>
    </div>
  );
};
