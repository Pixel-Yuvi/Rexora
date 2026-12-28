'use client';

import React, { useState, useRef } from 'react';
import { useWorkspaceMedia } from '@/hooks/useWorkspaceMedia';
import { useAnimeStagger } from '@/lib/motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { EmptyState } from '@/components/ui/empty-state';
import { useToast } from '@/components/ui/toast';
import type { MediaAsset } from '@/mocks';
import { UploadCloud, Search, Grid, List, Eye, Trash2, Film, Volume2 } from 'lucide-react';

export const MediaLibraryPage: React.FC = () => {
  const {
    media,
    isAuthenticated,
    isLoading,
    error,
    refreshMedia,
    uploadFile,
    uploadDemoMedia,
    deleteMedia,
  } = useWorkspaceMedia();
  const { addToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [viewLayout, setViewLayout] = useState<'grid' | 'list'>('grid');
  const [filterType, setFilterType] = useState<'all' | 'image' | 'video' | 'audio'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectAsset, setInspectAsset] = useState<MediaAsset | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const pageRef = useRef<HTMLDivElement>(null);
  useAnimeStagger(pageRef, '[data-anime-stagger]', [filterType, viewLayout]);

  const filtered = media.filter((item) => {
    if (filterType !== 'all' && item.fileType !== filterType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchFilename = item.filename.toLowerCase().includes(q);
      const matchTags = item.tags.some((t) => t.toLowerCase().includes(q));
      if (!matchTitle && !matchFilename && !matchTags) return false;
    }
    return true;
  });

  const handleSimulateUpload = () => {
    setIsUploading(true);
    setUploadProgress(20);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          const newAsset = uploadDemoMedia({
            title: '4K Glacier Ascender Drone Footage',
            filename: `glacier-drone-${Date.now().toString().slice(-4)}.mp4`,
            fileType: 'video',
            aspectRatio: '9:16',
            sizeBytes: 28400000,
            width: 1080,
            height: 1920,
            durationSeconds: 45,
            url: '/assets/promo/05-content-studio.png',
            thumbnailUrl: '/assets/promo/05-content-studio.png',
            tags: ['drone', 'video', 'glacier'],
          });
          addToast({
            type: 'success',
            title: 'Asset Uploaded',
            message: `"${newAsset.title}" uploaded and cataloged in the Media Vault.`,
          });
          return 0;
        }
        return prev + 25;
      });
    }, 150);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsUploading(true);
    setUploadProgress(35);
    try {
      const uploaded = await uploadFile(file);
      setUploadProgress(100);
      addToast({
        type: 'success',
        title: 'Asset Uploaded',
        message: `"${uploaded.title}" uploaded and cataloged in workspace Media Vault.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Upload Failed',
        message: err instanceof Error ? err.message : 'Unable to upload asset to workspace bucket.',
      });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleUploadTrigger = () => {
    if (isAuthenticated) {
      fileInputRef.current?.click();
      return;
    }
    handleSimulateUpload();
  };

  const handleDelete = async (id: string, title: string) => {
    try {
      await deleteMedia(id);
      if (inspectAsset?.id === id) setInspectAsset(null);
      addToast({
        type: 'info',
        title: 'Asset Deleted',
        message: `"${title}" was removed from the Media Vault.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: err instanceof Error ? err.message : 'Unable to delete workspace asset.',
      });
    }
  };

  return (
    <div ref={pageRef} className="space-y-6">
      {/* Top Banner & Upload Simulator */}
      <div
        data-anime-stagger
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
            Media Vault & Asset Gallery
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Cloud repository for 4K photography, vertical reels, and brand vectors ({media.length}{' '}
            assets)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm,audio/wav,audio/webm,audio/mpeg,audio/mp4,audio/ogg,application/pdf"
            className="hidden"
            onChange={handleFileChange}
          />
          <Button
            size="sm"
            onClick={handleUploadTrigger}
            disabled={isUploading}
            className="gap-1.5 shadow-sm"
          >
            <UploadCloud className="h-3.5 w-3.5" />
            {isUploading
              ? `Uploading (${uploadProgress}%)...`
              : isAuthenticated
                ? 'Upload Asset'
                : 'Simulate Upload Asset'}
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 rounded-xl border border-danger/40 bg-danger/10 text-xs text-danger flex items-center justify-between gap-2"
        >
          <span>{error}</span>
          <Button size="sm" variant="outline" onClick={refreshMedia} className="text-xs">
            Retry
          </Button>
        </div>
      )}

      {/* Upload Progress Bar if active */}
      {isUploading && (
        <div className="p-3 rounded-xl border border-primary/40 bg-primary/10 animate-in fade-in space-y-2">
          <div className="flex justify-between text-xs font-mono text-primary font-semibold">
            <span>Uploading High-Res Asset...</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="w-full h-1.5 bg-surface-elevated rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-200"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Supabase Storage Quota & Bucket Telemetry Strip (06-media-library-reference.png parity) */}
      <div className="p-3.5 rounded-xl border border-border bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 flex-1 max-w-md">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-semibold text-foreground">S3 Media Vault Bucket</span>
            <span className="text-primary">
              {(media.reduce((acc, m) => acc + m.sizeBytes, 0) / 1000000).toFixed(1)} MB / 10,000 MB
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-surface-elevated overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-300"
              style={{
                width: `${Math.min(100, Math.max(4, Math.round((media.reduce((acc, m) => acc + m.sizeBytes, 0) / 1000000000) * 100)))}%`,
              }}
            />
          </div>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-mono text-muted">
          <Badge variant="outline" className="text-[10px] font-mono border-primary/40 text-primary">
            RLS Policy Active
          </Badge>
          <span>CDN Edge Cached</span>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface p-3 rounded-xl border border-border">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              type="text"
              placeholder="Search assets by title, filename, or tag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 text-xs h-9 bg-surface-elevated"
            />
          </div>

          <div className="flex items-center bg-surface-elevated p-1 rounded-lg border border-border">
            {(['all', 'image', 'video', 'audio'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-2.5 py-1 rounded text-xs font-medium capitalize transition-colors ${
                  filterType === t
                    ? 'bg-primary text-primary-foreground font-semibold'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* View Switcher (Grid vs List) */}
        <div className="flex items-center gap-1 bg-surface-elevated p-1 rounded-lg border border-border">
          <button
            onClick={() => setViewLayout('grid')}
            className={`p-1.5 rounded transition-colors ${
              viewLayout === 'grid'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted hover:text-foreground'
            }`}
            title="Grid View"
          >
            <Grid className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setViewLayout('list')}
            className={`p-1.5 rounded transition-colors ${
              viewLayout === 'list'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted hover:text-foreground'
            }`}
            title="List View"
          >
            <List className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Assets View */}
      {isLoading && filtered.length === 0 ? (
        <div className="py-12 text-center text-xs font-mono text-muted">
          Loading workspace media vault...
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No assets found"
          description="No media assets match your query. Upload new photography or reels to get started."
          action={
            <Button size="sm" onClick={handleUploadTrigger}>
              Upload First Asset
            </Button>
          }
        />
      ) : viewLayout === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((item) => (
            <Card
              key={item.id}
              className="group overflow-hidden border-border bg-surface hover:border-primary/60 transition-colors flex flex-col justify-between"
            >
              <div
                className="relative aspect-square overflow-hidden bg-surface-elevated cursor-pointer"
                onClick={() => setInspectAsset(item)}
              >
                {item.fileType === 'audio' ? (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-surface-elevated to-surface p-3">
                    <Volume2 className="w-9 h-9 text-primary" />
                    <span className="text-[10px] font-mono text-primary/80">STUDIO AUDIO</span>
                  </div>
                ) : item.fileType === 'video' &&
                  (!item.thumbnailUrl || item.thumbnailUrl === item.url) ? (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-surface-elevated to-surface">
                    <Film className="w-10 h-10 text-primary/70" />
                  </div>
                ) : item.thumbnailUrl.toLowerCase().endsWith('.svg') ? (
                  <div className="flex h-full w-full items-center justify-center bg-surface-elevated p-10">
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className="max-h-28 max-w-28 object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                ) : (
                  <img
                    src={item.thumbnailUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                )}
                <div className="absolute top-2 left-2 flex items-center gap-1">
                  <Badge
                    variant="outline"
                    className="bg-black/60 backdrop-blur-xs text-[10px] font-mono px-1.5 py-0 border-white/20"
                  >
                    {item.aspectRatio}
                  </Badge>
                  {item.fileType === 'video' && (
                    <Badge
                      variant="outline"
                      className="bg-red-500/80 text-white text-[10px] font-mono px-1.5 py-0 border-0 flex items-center gap-1"
                    >
                      <Film className="w-2.5 h-2.5" /> {item.durationSeconds}s
                    </Badge>
                  )}
                </div>
              </div>

              <CardContent className="p-3 space-y-2">
                <div>
                  <h4
                    onClick={() => setInspectAsset(item)}
                    className="text-xs font-semibold text-foreground truncate hover:text-primary cursor-pointer"
                  >
                    {item.title}
                  </h4>
                  <p className="text-[10px] font-mono text-muted">
                    {(item.sizeBytes / 1000000).toFixed(1)} MB • {item.width}×{item.height}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1">
                  {item.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-surface-elevated text-muted border border-border"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border/40 text-[10px] font-mono">
                  <span className="text-muted">
                    {item.usedInPostIds.length > 0
                      ? `Used in ${item.usedInPostIds.length} posts`
                      : 'Unused'}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setInspectAsset(item)}
                      className="p-1 hover:bg-surface-elevated rounded text-muted hover:text-foreground"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id, item.title)}
                      className="p-1 hover:bg-danger/10 rounded text-muted hover:text-danger"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-surface overflow-hidden">
          <div className="divide-y divide-border">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="p-3 flex items-center justify-between gap-4 hover:bg-surface-elevated/40 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {item.fileType === 'audio' ? (
                    <div
                      onClick={() => setInspectAsset(item)}
                      className="w-12 h-12 rounded-lg border border-border shrink-0 cursor-pointer flex items-center justify-center bg-surface-elevated"
                    >
                      <Volume2 className="w-5 h-5 text-primary" />
                    </div>
                  ) : item.fileType === 'video' &&
                    (!item.thumbnailUrl || item.thumbnailUrl === item.url) ? (
                    <div
                      onClick={() => setInspectAsset(item)}
                      className="w-12 h-12 rounded-lg border border-border shrink-0 cursor-pointer flex items-center justify-center bg-surface-elevated"
                    >
                      <Film className="w-5 h-5 text-primary/70" />
                    </div>
                  ) : (
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className={`w-12 h-12 rounded-lg border border-border shrink-0 cursor-pointer ${
                        item.thumbnailUrl.toLowerCase().endsWith('.svg')
                          ? 'object-contain p-1.5 bg-surface-elevated'
                          : 'object-cover'
                      }`}
                      onClick={() => setInspectAsset(item)}
                    />
                  )}
                  <div className="space-y-0.5">
                    <h4
                      onClick={() => setInspectAsset(item)}
                      className="text-xs font-semibold text-foreground hover:text-primary cursor-pointer"
                    >
                      {item.title}
                    </h4>
                    <p className="text-[10px] font-mono text-muted">
                      {item.filename} • {(item.sizeBytes / 1000000).toFixed(1)} MB • {item.width}×
                      {item.height} • Aspect: {item.aspectRatio}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-muted">
                    {item.usedInPostIds.length > 0
                      ? `In ${item.usedInPostIds.length} posts`
                      : 'Unused'}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setInspectAsset(item)}
                    className="gap-1 text-xs"
                  >
                    <Eye className="w-3.5 h-3.5" /> Inspect
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(item.id, item.title)}
                    className="text-danger hover:bg-danger/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Media Inspection Modal */}
      {inspectAsset && (
        <Modal
          open={!!inspectAsset}
          onClose={() => setInspectAsset(null)}
          title={`Asset Inspection: ${inspectAsset.title}`}
          size="lg"
          footer={
            <div className="flex items-center justify-between w-full">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDelete(inspectAsset.id, inspectAsset.title)}
                className="text-danger hover:bg-danger/10 gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete Asset
              </Button>
              <Button size="sm" onClick={() => setInspectAsset(null)}>
                Done
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="w-full max-h-[380px] rounded-xl overflow-hidden bg-black flex items-center justify-center border border-border p-4">
              {inspectAsset.fileType === 'audio' ? (
                <div className="w-full max-w-md flex flex-col items-center gap-3 py-6">
                  <Volume2 className="w-10 h-10 text-primary" />
                  <audio src={inspectAsset.url} controls className="w-full" />
                </div>
              ) : inspectAsset.fileType === 'video' &&
                (inspectAsset.mimeType?.startsWith('video/') ||
                  /\.(mp4|mov|webm)(\?|$)/i.test(inspectAsset.url)) ? (
                <video
                  src={inspectAsset.url}
                  controls
                  className="max-h-[380px] w-auto object-contain"
                />
              ) : (
                <img
                  src={inspectAsset.url}
                  alt={inspectAsset.title}
                  className="max-h-[380px] w-auto object-contain"
                />
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 rounded-xl bg-surface-elevated border border-border text-xs font-mono">
              <div>
                <span className="text-muted block text-[10px]">Aspect Ratio</span>
                <span className="font-semibold text-foreground">{inspectAsset.aspectRatio}</span>
              </div>
              <div>
                <span className="text-muted block text-[10px]">Dimensions</span>
                <span className="font-semibold text-foreground">
                  {inspectAsset.width} × {inspectAsset.height}
                </span>
              </div>
              <div>
                <span className="text-muted block text-[10px]">File Size</span>
                <span className="font-semibold text-foreground">
                  {(inspectAsset.sizeBytes / 1000000).toFixed(2)} MB
                </span>
              </div>
              <div>
                <span className="text-muted block text-[10px]">MIME Type</span>
                <span className="font-semibold text-foreground">{inspectAsset.mimeType}</span>
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-muted block mb-1">Catalog Tags</span>
              <div className="flex flex-wrap gap-1.5">
                {inspectAsset.tags.map((t) => (
                  <Badge key={t} variant="outline" className="font-mono text-xs">
                    #{t}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
