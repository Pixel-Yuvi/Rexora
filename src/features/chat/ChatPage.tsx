import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar } from '@/components/ui/avatar';
import { Send, Hash, Paperclip, Smile } from 'lucide-react';

export const ChatPage: React.FC = () => {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'Marcus Vance',
      avatar: 'MV',
      text: 'Hey team, the November campaign schedule is populated. Please verify your assigned drafts.',
      time: '14:22',
      isMe: false,
    },
    {
      id: 2,
      sender: 'Elena Rostova',
      avatar: 'ER',
      text: 'Reviewing the Alpine Series reel now. Added 3 hooks to the studio composer.',
      time: '14:25',
      isMe: false,
    },
    {
      id: 3,
      sender: 'Sarah Jenkins',
      avatar: 'SJ',
      text: 'Awesome, approved Post #8821. It will dispatch Friday at 18:00 UTC.',
      time: '14:30',
      isMe: true,
    },
  ]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        sender: 'Sarah Jenkins',
        avatar: 'SJ',
        text: message,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isMe: true,
      },
    ]);
    setMessage('');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
            Team Coordination Chat
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Real-time messaging embedded beside publishing operations
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-[560px]">
        {/* Channel List (4 cols) */}
        <Card className="md:col-span-4 p-4 flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted px-2">
              Channels
            </span>
            {[
              { name: 'general', unread: 0, active: true },
              { name: 'campaign-winter', unread: 3, active: false },
              { name: 'client-approvals', unread: 0, active: false },
              { name: 'design-feedback', unread: 1, active: false },
            ].map((c) => (
              <button
                key={c.name}
                className={`flex items-center justify-between w-full px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  c.active
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-muted hover:bg-surface-elevated hover:text-foreground'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Hash className="h-3.5 w-3.5" />
                  <span>{c.name}</span>
                </div>
                {c.unread > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-primary text-background font-mono text-[9px] font-bold">
                    {c.unread}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="p-3 rounded-lg bg-surface-elevated/60 border border-border text-[11px] text-muted">
            Supabase Realtime WebSocket connected.
          </div>
        </Card>

        {/* Message Stream (8 cols) */}
        <Card className="md:col-span-8 flex flex-col justify-between overflow-hidden">
          {/* Header */}
          <div className="px-6 py-3 border-b border-border bg-surface-elevated/30 flex items-center gap-2">
            <Hash className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold text-foreground">general</span>
            <span className="text-xs text-muted font-mono ml-2">• 5 members online</span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((m) => (
              <div key={m.id} className={`flex gap-3 ${m.isMe ? 'flex-row-reverse' : ''}`}>
                <Avatar fallback={m.avatar} size="sm" />
                <div className={`max-w-md ${m.isMe ? 'items-end' : ''}`}>
                  <div className={`flex items-center gap-2 mb-1 ${m.isMe ? 'justify-end' : ''}`}>
                    <span className="text-xs font-semibold text-foreground">{m.sender}</span>
                    <span className="text-[10px] text-muted font-mono">{m.time}</span>
                  </div>
                  <div
                    className={`p-3 rounded-xl text-xs leading-relaxed ${
                      m.isMe
                        ? 'bg-primary text-background font-medium'
                        : 'bg-surface-elevated border border-border text-foreground'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Composer */}
          <form onSubmit={handleSend} className="p-4 border-t border-border bg-surface-elevated/20 flex gap-2">
            <Button type="button" variant="ghost" size="icon" className="shrink-0 text-muted">
              <Paperclip className="h-4 w-4" />
            </Button>
            <Input
              placeholder="Message #general..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="flex-1 h-10"
            />
            <Button type="button" variant="ghost" size="icon" className="shrink-0 text-muted">
              <Smile className="h-4 w-4" />
            </Button>
            <Button type="submit" size="sm" className="h-10 px-4 shrink-0">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};
