import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Folder, Upload, Image as ImageIcon, Video, MoreVertical } from 'lucide-react';
import { useDrawer } from '@/hooks/useDrawer';

export const MediaLibraryPage: React.FC = () => {
  const { openDrawer } = useDrawer();

  const assets = [
    { id: 'media-441', name: 'launch-video-9x16.mp4', type: 'video', size: '42.1 MB', dims: '1080x1920', date: 'Nov 09' },
    { id: 'media-442', name: 'summit-hero-banner.png', type: 'image', size: '4.8 MB', dims: '1920x1080', date: 'Nov 08' },
    { id: 'media-443', name: 'colorado-ridge-b-roll.mp4', type: 'video', size: '89.4 MB', dims: '1080x1920', date: 'Nov 07' },
    { id: 'media-444', name: 'jacket-waterproof-test.png', type: 'image', size: '2.1 MB', dims: '1080x1080', date: 'Nov 05' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
            Media Asset Vault
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Cloud storage buckets & media asset library (42.8 GB / 100 GB used)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5">
            <Folder className="h-3.5 w-3.5" />
            New Folder
          </Button>
          <Button size="sm" className="gap-1.5 shadow-sm">
            <Upload className="h-3.5 w-3.5" />
            Upload Asset
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="w-72">
          <Input isSearch placeholder="Filter files by name or tag..." className="h-9" />
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted font-mono">
          <span>Storage: 42.8%</span>
          <div className="w-24 h-2 rounded-full bg-surface-elevated overflow-hidden border border-border">
            <div className="h-full bg-primary rounded-full w-[42.8%]" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {assets.map((asset) => (
          <Card
            key={asset.id}
            onClick={() => openDrawer(asset.id)}
            className="cursor-pointer group hover:border-primary/50 overflow-hidden"
          >
            <div className="h-36 bg-surface-elevated flex items-center justify-center border-b border-border relative overflow-hidden">
              {asset.type === 'video' ? (
                <Video className="h-10 w-10 text-primary/60 group-hover:text-primary transition-colors" />
              ) : (
                <ImageIcon className="h-10 w-10 text-secondary/60 group-hover:text-secondary transition-colors" />
              )}
              <span className="absolute bottom-2 right-2 text-[10px] font-mono px-1.5 py-0.5 rounded bg-background/80 text-foreground">
                {asset.dims}
              </span>
            </div>
            <CardContent className="p-3">
              <div className="flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                    {asset.name}
                  </p>
                  <p className="text-[10px] font-mono text-muted mt-0.5">
                    {asset.size} • {asset.date}
                  </p>
                </div>
                <button className="text-muted hover:text-foreground p-1">
                  <MoreVertical className="h-3.5 w-3.5" />
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
