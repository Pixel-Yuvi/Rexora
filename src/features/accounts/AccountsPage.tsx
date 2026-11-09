import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RefreshCw, Plus, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useToast } from '@/components/ui/toast';

export const AccountsPage: React.FC = () => {
  const { addToast } = useToast();

  const handleSync = (handle: string) => {
    addToast({
      type: 'info',
      title: 'Syncing Channel',
      message: `Fetching latest metadata and token status for ${handle}`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
            Connected Accounts
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Social network OAuth connections & token lifecycle management
          </p>
        </div>
        <Button size="sm" className="gap-1.5 shadow-sm">
          <Plus className="h-3.5 w-3.5" />
          Connect Account
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            platform: 'YouTube',
            handle: '@SummitHQ',
            name: 'Summit Agency Official',
            followers: '142K',
            status: 'active',
            expires: 'In 52 days',
            scopes: 'youtube.upload, youtube.readonly',
          },
          {
            platform: 'Instagram',
            handle: '@summitgear',
            name: 'Summit Gear Co',
            followers: '84.3K',
            status: 'active',
            expires: 'In 19 days',
            scopes: 'instagram_basic, instagram_content_publish',
          },
          {
            platform: 'Facebook',
            handle: 'SummitApparelPage',
            name: 'Summit Official FB',
            followers: '39.5K',
            status: 'expiring_soon',
            expires: 'In 3 days',
            scopes: 'pages_read_engagement, pages_manage_posts',
          },
        ].map((acc, i) => (
          <Card key={i} className="flex flex-col justify-between">
            <CardHeader className="pb-3 border-b border-border/80">
              <div className="flex items-center justify-between">
                <Badge
                  variant={acc.status === 'active' ? 'success' : 'warning'}
                  className="gap-1"
                >
                  {acc.status === 'active' ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <AlertTriangle className="h-3 w-3" />
                  )}
                  {acc.status === 'active' ? 'Active' : 'Expiring Soon'}
                </Badge>
                <span className="text-[10px] font-mono text-muted">{acc.platform}</span>
              </div>
              <CardTitle className="text-base mt-2">{acc.name}</CardTitle>
              <CardDescription className="font-mono text-xs text-primary">
                {acc.handle}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted">Followers:</span>
                <span className="font-mono font-bold text-foreground">{acc.followers}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted">Token Expiration:</span>
                <span className="font-mono text-muted">{acc.expires}</span>
              </div>
              <div className="pt-2 border-t border-border flex items-center justify-between">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSync(acc.handle)}
                  className="h-8 text-xs gap-1.5 text-muted hover:text-foreground"
                >
                  <RefreshCw className="h-3 w-3" />
                  Sync Data
                </Button>
                <Button variant="outline" size="sm" className="h-8 text-xs">
                  Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
