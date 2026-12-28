'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useWorkspaceChat } from '@/hooks/useWorkspaceChat';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { EmptyState } from '@/components/ui/empty-state';
import { useToast } from '@/components/ui/toast';
import { useAnimeStagger } from '@/lib/motion';
import {
  Hash,
  Lock,
  Send,
  Users,
  Search,
  Sparkles,
  Plus,
  Flame,
  Rocket,
  ThumbsUp,
  CheckCircle2,
  Heart,
  Zap,
  Hand,
} from 'lucide-react';

const REACTION_META: Record<string, { Icon: typeof Flame; label: string }> = {
  '🔥': { Icon: Flame, label: 'Fire' },
  '🚀': { Icon: Rocket, label: 'Rocket' },
  '👍': { Icon: ThumbsUp, label: 'Thumbs up' },
  '✅': { Icon: CheckCircle2, label: 'Done' },
  '❤️': { Icon: Heart, label: 'Love' },
  '🙌': { Icon: Sparkles, label: 'Celebrate' },
  '⚡': { Icon: Zap, label: 'Zap' },
  '👌': { Icon: Hand, label: 'Looks good' },
};

export const ChatPage: React.FC = () => {
  const {
    chatChannels,
    chatMessages,
    isAuthenticated,
    isLoading,
    error,
    loadChannelMessages,
    createChannel,
    sendMessage,
    toggleReaction,
  } = useWorkspaceChat();
  const { addToast } = useToast();

  const [activeChannelId, setActiveChannelId] = useState<string>('');
  const [channelSearch, setChannelSearch] = useState('');
  const [inputText, setInputText] = useState('');
  const [newChannelOpen, setNewChannelOpen] = useState(false);
  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelTopic, setNewChannelTopic] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);

  useAnimeStagger(pageRef, '[data-anime-stagger]', []);

  const activeChannel =
    chatChannels.find((c) => c.id === activeChannelId) || chatChannels[0] || null;

  useEffect(() => {
    if (!activeChannelId && chatChannels.length > 0) {
      setActiveChannelId(chatChannels[0]!.id);
    }
  }, [activeChannelId, chatChannels]);

  useEffect(() => {
    if (isAuthenticated && activeChannel?.id) {
      void loadChannelMessages(activeChannel.id);
    }
  }, [isAuthenticated, activeChannel?.id, loadChannelMessages]);

  const messages = useMemo(
    () => (activeChannel ? chatMessages[activeChannel.id] || [] : []),
    [chatMessages, activeChannel],
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!inputText.trim() || !activeChannel || isSending) return;
    setIsSending(true);
    try {
      await sendMessage(activeChannel.id, inputText.trim());
      setInputText('');
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Message Failed',
        message: err instanceof Error ? err.message : 'Unable to deliver message.',
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleCreateChannel = async () => {
    if (!newChannelName.trim()) return;
    try {
      const created = await createChannel(
        newChannelName.trim(),
        newChannelTopic.trim() || undefined,
      );
      setActiveChannelId(created.id);
      setNewChannelOpen(false);
      setNewChannelName('');
      setNewChannelTopic('');
      addToast({
        type: 'success',
        title: 'Channel Created',
        message: `#${created.name} is ready for workspace collaboration.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Unable to Create Channel',
        message: err instanceof Error ? err.message : 'Channel creation failed.',
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  const handleQuickEmoji = (emoji: string) => {
    setInputText((prev) => `${prev} ${emoji} `);
  };

  return (
    <div ref={pageRef} className="h-[calc(100vh-140px)] flex flex-col space-y-4">
      <div
        data-anime-stagger
        className="flex items-center justify-between pb-2 border-b border-border"
      >
        <div>
          <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
            Team Collaboration &amp; Dispatch Chat
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Internal real-time messaging, review discussions &amp; campaign channels
          </p>
        </div>
        {isAuthenticated && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setNewChannelOpen(true)}
            className="gap-1.5 text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            New Channel
          </Button>
        )}
      </div>

      {error && (
        <div className="p-3 rounded-xl border border-danger/40 bg-danger/10 text-xs text-danger font-mono">
          {error}
        </div>
      )}

      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-4 overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
        {/* Left Channel Sidebar (3 cols) */}
        <div className="md:col-span-4 lg:col-span-3 border-r border-border p-3 flex flex-col justify-between overflow-y-auto space-y-4 bg-surface-elevated/20">
          <div className="space-y-4">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                value={channelSearch}
                onChange={(e) => setChannelSearch(e.target.value)}
                placeholder="Jump to channel..."
                className="pl-8 text-xs h-8 bg-surface-elevated"
              />
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-mono font-semibold uppercase text-muted tracking-wider px-2">
                Channels
              </span>
              {chatChannels
                .filter(
                  (c) =>
                    !c.isDirectMessage &&
                    (!channelSearch.trim() ||
                      c.name.toLowerCase().includes(channelSearch.toLowerCase())),
                )
                .map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setActiveChannelId(c.id)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      activeChannel?.id === c.id
                        ? 'bg-primary/10 text-primary font-semibold'
                        : 'text-muted hover:text-foreground hover:bg-surface-elevated/60'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {c.isPrivate ? (
                        <Lock className="w-3.5 h-3.5 shrink-0 text-muted" />
                      ) : (
                        <Hash className="w-3.5 h-3.5 shrink-0 text-primary" />
                      )}
                      <span className="truncate">{c.name}</span>
                    </div>
                    {c.unreadCount > 0 && (
                      <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-primary text-primary-foreground font-mono">
                        {c.unreadCount}
                      </span>
                    )}
                  </button>
                ))}
            </div>

            {!isAuthenticated && chatChannels.some((c) => c.isDirectMessage) && (
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-semibold uppercase text-muted tracking-wider px-2">
                  Direct Messages
                </span>
                {chatChannels
                  .filter(
                    (c) =>
                      c.isDirectMessage &&
                      (!channelSearch.trim() ||
                        c.name.toLowerCase().includes(channelSearch.toLowerCase())),
                  )
                  .map((dm) => (
                    <button
                      key={dm.id}
                      onClick={() => setActiveChannelId(dm.id)}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        activeChannel?.id === dm.id
                          ? 'bg-primary/10 text-primary font-semibold'
                          : 'text-muted hover:text-foreground hover:bg-surface-elevated/60'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <div className="w-2 h-2 rounded-full bg-success" />
                        <span className="truncate">{dm.name}</span>
                      </div>
                      {dm.unreadCount > 0 && (
                        <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-primary text-primary-foreground font-mono">
                          {dm.unreadCount}
                        </span>
                      )}
                    </button>
                  ))}
              </div>
            )}
          </div>

          {!isAuthenticated && (
            <div className="p-2.5 rounded-xl border border-border bg-surface text-xs space-y-1">
              <span className="font-semibold text-foreground flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-primary" /> Sandbox Auto-Responder
              </span>
              <p className="text-[10px] text-muted">
                Demo sandbox mode simulates teammate acknowledgements automatically.
              </p>
            </div>
          )}
        </div>

        {/* Right Active Channel & Chat Stream (9 cols) */}
        <div className="md:col-span-8 lg:col-span-9 flex flex-col justify-between overflow-hidden bg-surface">
          {!activeChannel ? (
            <div className="flex-1 flex items-center justify-center p-6">
              <EmptyState
                title={isLoading ? 'Loading workspace channels...' : 'No chat channels created yet'}
                description="Create your first channel to start collaborating with workspace members."
              />
            </div>
          ) : (
            <>
              <div className="p-3 border-b border-border flex items-center justify-between bg-surface-elevated/40">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold">
                    {activeChannel.isDirectMessage ? '@' : '#'}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      <span>{activeChannel.name}</span>
                      {activeChannel.isPrivate && <Lock className="w-3 h-3 text-muted" />}
                    </h3>
                    <p className="text-[10px] text-muted font-mono truncate max-w-md">
                      {activeChannel.topic || 'Workspace discussion stream'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-muted font-mono">
                  <Users className="w-3.5 h-3.5 text-primary" />
                  <span>{isAuthenticated ? 'Live Channel' : 'Sandbox Channel'}</span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 ? (
                  <div className="py-12 text-center text-xs font-mono text-muted">
                    No messages in #{activeChannel.name} yet. Start the thread below.
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div key={msg.id} className="flex items-start gap-3 group">
                      {msg.senderAvatar ? (
                        <img
                          src={msg.senderAvatar}
                          alt={msg.senderName}
                          className="w-8 h-8 rounded-full object-cover border border-border shrink-0 mt-0.5"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-primary/15 border border-border flex items-center justify-center text-xs font-bold text-primary shrink-0 mt-0.5">
                          {msg.senderName.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-foreground">
                            {msg.senderName}
                          </span>
                          <span className="text-[10px] font-mono text-muted">{msg.timestamp}</span>
                        </div>
                        <p className="text-xs text-foreground/90 leading-relaxed bg-surface-elevated/40 p-2.5 rounded-xl border border-border/60 max-w-2xl whitespace-pre-wrap">
                          {msg.text}
                        </p>

                        {!isAuthenticated && (
                          <div className="flex items-center gap-1 pt-1">
                            {msg.reactions.map((r) => {
                              const meta = REACTION_META[r.emoji];
                              return (
                                <button
                                  key={r.emoji}
                                  type="button"
                                  aria-label={`${meta?.label ?? r.emoji} reaction, ${r.count}`}
                                  onClick={() => toggleReaction(activeChannel.id, msg.id, r.emoji)}
                                  className="px-2 py-0.5 rounded-full border border-border bg-surface-elevated hover:bg-primary/10 text-[11px] font-mono flex items-center gap-1 transition-colors"
                                >
                                  {meta ? (
                                    <meta.Icon className="h-3 w-3 text-primary" aria-hidden="true" />
                                  ) : (
                                    <span>{r.emoji}</span>
                                  )}
                                  <span className="text-[10px] text-muted">{r.count}</span>
                                </button>
                              );
                            })}
                            <button
                              type="button"
                              aria-label="Add heart reaction"
                              onClick={() => toggleReaction(activeChannel.id, msg.id, '❤️')}
                              className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 p-1 hover:bg-surface-elevated rounded text-muted hover:text-foreground text-xs transition-opacity"
                            >
                              <Heart className="h-3 w-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              aria-label="Add fire reaction"
                              onClick={() => toggleReaction(activeChannel.id, msg.id, '🔥')}
                              className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 p-1 hover:bg-surface-elevated rounded text-muted hover:text-foreground text-xs transition-opacity"
                            >
                              <Flame className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-3 border-t border-border bg-surface-elevated/30 space-y-2">
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-[10px] text-muted font-mono">Quick React:</span>
                  {['🔥', '🚀', '👍', '✅', '❤️'].map((em) => {
                    const meta = REACTION_META[em];
                    return (
                      <button
                        key={em}
                        type="button"
                        aria-label={meta ? `Insert ${meta.label.toLowerCase()}` : 'Insert reaction'}
                        title={meta?.label}
                        onClick={() => handleQuickEmoji(em)}
                        className="p-1 rounded text-muted hover:bg-surface-elevated hover:text-foreground transition-colors"
                      >
                        {meta ? (
                          <meta.Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <span className="text-xs">{em}</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <Input
                    type="text"
                    placeholder={`Message #${activeChannel.name}... (Press Enter to send)`}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="flex-1 text-xs bg-surface-elevated"
                  />
                  <Button
                    size="sm"
                    onClick={() => void handleSend()}
                    disabled={!inputText.trim() || isSending}
                    className="gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Send
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <Modal
        open={newChannelOpen}
        onClose={() => setNewChannelOpen(false)}
        title="Create Workspace Channel"
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-muted block mb-1">Channel Name</label>
            <Input
              placeholder="e.g. q4-launch"
              value={newChannelName}
              onChange={(e) => setNewChannelName(e.target.value)}
              className="text-xs font-mono"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted block mb-1">Topic</label>
            <Input
              placeholder="Optional discussion topic"
              value={newChannelTopic}
              onChange={(e) => setNewChannelTopic(e.target.value)}
              className="text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setNewChannelOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => void handleCreateChannel()}
              disabled={!newChannelName.trim()}
            >
              Create Channel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
