import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles, ImagePlus, Send, Eye } from 'lucide-react';
import { useToast } from '@/components/ui/toast';

export const ContentStudioPage: React.FC = () => {
  const [caption, setCaption] = useState('');
  const [selectedChannels, setSelectedChannels] = useState<string[]>(['instagram', 'youtube']);
  const { addToast } = useToast();

  const toggleChannel = (channel: string) => {
    setSelectedChannels((prev) =>
      prev.includes(channel) ? prev.filter((c) => c !== channel) : [...prev, channel]
    );
  };

  const handleSaveDraft = () => {
    addToast({
      type: 'success',
      title: 'Draft Saved',
      message: 'Your draft has been saved to the staging vault.',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">Content Studio</h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Cross-platform composer with real-time simulator & constraint validation
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleSaveDraft}>
            Save Draft
          </Button>
          <Button size="sm" className="gap-1.5 shadow-sm">
            <Send className="h-3.5 w-3.5" />
            Submit for Approval
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Composer Left Pane (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Target Connected Channels</CardTitle>
              <CardDescription>Select channels to receive this post</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'instagram', label: 'Instagram @summitgear', color: 'border-channel-instagram/40' },
                  { id: 'youtube', label: 'YouTube @SummitHQ', color: 'border-channel-youtube/40' },
                  { id: 'facebook', label: 'Facebook SummitApparel', color: 'border-channel-facebook/40' },
                ].map((c) => (
                  <button
                    key={c.id}
                    onClick={() => toggleChannel(c.id)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                      selectedChannels.includes(c.id)
                        ? 'bg-primary/10 border-primary text-primary font-semibold'
                        : 'bg-surface border-border text-muted hover:text-foreground'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm">Master Caption</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCaption((prev) => prev + '\n\n#alpinelife #outdooradventure')}
                className="text-xs text-primary gap-1"
              >
                <Sparkles className="h-3 w-3" />
                AI Hook Suggestions
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                placeholder="What are you sharing with your audience today?"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="min-h-[140px]"
              />
              <div className="flex items-center justify-between text-xs text-muted font-mono">
                <span>{caption.length} characters</span>
                <span>Max: 2,200 (Instagram)</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col items-center justify-center p-8 rounded-xl border-2 border-dashed border-border bg-surface/50 text-center cursor-pointer hover:border-primary/50 transition-colors">
                <ImagePlus className="h-8 w-8 text-muted mb-2" />
                <span className="text-sm font-medium text-foreground">Attach Media Asset</span>
                <span className="text-xs text-muted mt-0.5">Drag and drop MP4 or PNG up to 100MB</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Live Simulator Right Pane (5 cols) */}
        <div className="lg:col-span-5">
          <Card className="sticky top-20 overflow-hidden">
            <CardHeader className="pb-3 border-b border-border bg-surface-elevated/40">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Eye className="h-4 w-4 text-primary" />
                  Live Feed Simulator
                </CardTitle>
                <Badge variant="outline">Instagram Reel (9:16)</Badge>
              </div>
            </CardHeader>
            <CardContent className="p-6 flex justify-center bg-background/50">
              <div className="w-[280px] h-[520px] rounded-3xl border-4 border-border bg-surface-elevated overflow-hidden shadow-2xl relative flex flex-col justify-between p-4">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full bg-primary/20 border border-primary/40" />
                  <span className="text-xs font-semibold text-foreground">summitgear</span>
                </div>
                <div className="space-y-2">
                  <p className="text-xs text-foreground/90 line-clamp-3">
                    {caption || 'Your caption will preview here live as you type in the master composer...'}
                  </p>
                  <span className="text-[10px] text-muted">Audio: Original Audio • 18.4K plays</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
