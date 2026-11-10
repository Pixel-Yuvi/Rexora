import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useDemoStore } from '@/store/demo-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Hash,
  Lock,
  Send,
  Users,
  Search,
  Sparkles,
} from 'lucide-react';

export const ChatPage: React.FC = () => {
  const { chatChannels, chatMessages, sendMessage, toggleReaction } = useDemoStore();

  const [activeChannelId, setActiveChannelId] = useState<string>('chan_winter');
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeChannel = chatChannels.find((c) => c.id === activeChannelId) || chatChannels[0]!;
  const messages = useMemo(() => chatMessages[activeChannel.id] || [], [chatMessages, activeChannel.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    sendMessage(activeChannel.id, inputText);
    setInputText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleQuickEmoji = (emoji: string) => {
    setInputText((prev) => `${prev} ${emoji} `);
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col space-y-4">
      {/* Top Banner */}
      <div className="flex items-center justify-between pb-2 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
            Team Collaboration & Dispatch Chat
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Internal real-time messaging, review discussions & campaign channels
          </p>
        </div>
      </div>

      {/* Main Chat Interface */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-4 overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
        {/* Left Channel Sidebar (3 cols) */}
        <div className="md:col-span-4 lg:col-span-3 border-r border-border p-3 flex flex-col justify-between overflow-y-auto space-y-4 bg-surface-elevated/20">
          <div className="space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
              <Input
                type="text"
                placeholder="Jump to channel or DM..."
                className="pl-8 text-xs h-8 bg-surface-elevated"
              />
            </div>

            {/* Channels */}
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-semibold uppercase text-muted tracking-wider px-2">
                Channels
              </span>
              {chatChannels
                .filter((c) => !c.isDirectMessage)
                .map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setActiveChannelId(c.id)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      activeChannel.id === c.id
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

            {/* Direct Messages */}
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-semibold uppercase text-muted tracking-wider px-2">
                Direct Messages
              </span>
              {chatChannels
                .filter((c) => c.isDirectMessage)
                .map((dm) => (
                  <button
                    key={dm.id}
                    onClick={() => setActiveChannelId(dm.id)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      activeChannel.id === dm.id
                        ? 'bg-primary/10 text-primary font-semibold'
                        : 'text-muted hover:text-foreground hover:bg-surface-elevated/60'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <div className="w-2 h-2 rounded-full bg-emerald-400" />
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
          </div>

          <div className="p-2.5 rounded-xl border border-border bg-surface text-xs space-y-1">
            <span className="font-semibold text-foreground flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-primary" /> Auto-Bot Active
            </span>
            <p className="text-[10px] text-muted">
              Sending a message will trigger a simulated teammate response after 1.4s.
            </p>
          </div>
        </div>

        {/* Right Active Channel & Chat Stream (9 cols) */}
        <div className="md:col-span-8 lg:col-span-9 flex flex-col justify-between overflow-hidden bg-surface">
          {/* Channel Header */}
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
              <span>6 Members</span>
            </div>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className="flex items-start gap-3 group">
                <img
                  src={msg.senderAvatar}
                  alt={msg.senderName}
                  className="w-8 h-8 rounded-full object-cover border border-border shrink-0 mt-0.5"
                />
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-foreground">{msg.senderName}</span>
                    <span className="text-[10px] font-mono text-muted">{msg.timestamp}</span>
                  </div>
                  <p className="text-xs text-foreground/90 leading-relaxed bg-surface-elevated/40 p-2.5 rounded-xl border border-border/60 max-w-2xl whitespace-pre-wrap">
                    {msg.text}
                  </p>

                  {/* Reactions */}
                  <div className="flex items-center gap-1 pt-1">
                    {msg.reactions.map((r) => (
                      <button
                        key={r.emoji}
                        onClick={() => toggleReaction(activeChannel.id, msg.id, r.emoji)}
                        className="px-2 py-0.5 rounded-full border border-border bg-surface-elevated hover:bg-primary/10 text-[11px] font-mono flex items-center gap-1 transition-colors"
                      >
                        <span>{r.emoji}</span>
                        <span className="text-[10px] text-muted">{r.count}</span>
                      </button>
                    ))}
                    {/* Add Reaction Button */}
                    <button
                      onClick={() => toggleReaction(activeChannel.id, msg.id, '❤️')}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-surface-elevated rounded text-muted hover:text-foreground text-xs transition-opacity"
                    >
                      +❤️
                    </button>
                    <button
                      onClick={() => toggleReaction(activeChannel.id, msg.id, '🔥')}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-surface-elevated rounded text-muted hover:text-foreground text-xs transition-opacity"
                    >
                      +🔥
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Emoji bar & Message Input Footer */}
          <div className="p-3 border-t border-border bg-surface-elevated/30 space-y-2">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[10px] text-muted font-mono">Quick React:</span>
              {['🔥', '🚀', '👍', '✅', '❤️'].map((em) => (
                <button
                  key={em}
                  onClick={() => handleQuickEmoji(em)}
                  className="px-1.5 py-0.5 rounded hover:bg-surface-elevated text-xs transition-colors"
                >
                  {em}
                </button>
              ))}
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
              <Button size="sm" onClick={handleSend} disabled={!inputText.trim()} className="gap-1.5">
                <Send className="w-3.5 h-3.5" />
                Send
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
