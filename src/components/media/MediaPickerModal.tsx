'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { useWorkspaceMedia } from '@/hooks/useWorkspaceMedia';
import type { MediaAsset } from '@/mocks';
import { UploadCloud, CheckCircle2, Film, Volume2 } from 'lucide-react';
import { useToast } from '@/components/ui/toast';

interface MediaPickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelectMedia: (asset: MediaAsset) => void;
  selectedUrl?: string;
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  open,
  onClose,
  onSelectMedia,
  selectedUrl,
}) => {
  const { media, isAuthenticated, isLoading, error, refreshMedia, uploadFile, uploadDemoMedia } =
    useWorkspaceMedia();
  const { addToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [filterType, setFilterType] = useState<'all' | 'image' | 'video' | 'audio'>('all');
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (open && isAuthenticated) {
      refreshMedia();
    }
  }, [open, isAuthenticated, refreshMedia]);

  const filtered = media.filter((m) => filterType === 'all' || m.fileType === filterType);

  const handleSimulatedUpload = () => {
    setIsUploading(true);
    setTimeout(() => {
      const newAsset = uploadDemoMedia({
        title: 'New Staging Camera Asset',
        filename: `camera-shoot-${Date.now().toString().slice(-4)}.jpg`,
        fileType: 'image',
        aspectRatio: '16:9',
        url: '/assets/promo/05-content-studio.png',
        thumbnailUrl: '/assets/promo/05-content-studio.png',
        tags: ['uploaded', 'fresh'],
      });
      setIsUploading(false);
      addToast({
        type: 'success',
        title: 'Media Uploaded',
        message: 'New high-resolution asset staged into the Media Vault.',
      });
      onSelectMedia(newAsset);
      onClose();
    }, 800);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsUploading(true);
    try {
      const uploaded = await uploadFile(file);
      addToast({
        type: 'success',
        title: 'Media Uploaded',
        message: `"${uploaded.title}" saved into workspace Media Vault.`,
      });
      onSelectMedia(uploaded);
      onClose();
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Upload Failed',
        message: err instanceof Error ? err.message : 'Unable to upload asset to workspace vault.',
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Select Asset from Media Vault" size="xl">
      <div className="space-y-4">
        {/* Top Controls: Filter & Upload Simulator */}
        <div className="flex items-center justify-between pb-2 border-b border-border">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                filterType === 'all'
                  ? 'bg-primary text-primary-foreground font-semibold'
                  : 'text-muted hover:text-foreground'
              }`}
            >
              All Assets ({media.length})
            </button>
            <button
              onClick={() => setFilterType('image')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                filterType === 'image'
                  ? 'bg-primary text-primary-foreground font-semibold'
                  : 'text-muted hover:text-foreground'
              }`}
            >
              Images
            </button>
            <button
              onClick={() => setFilterType('video')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                filterType === 'video'
                  ? 'bg-primary text-primary-foreground font-semibold'
                  : 'text-muted hover:text-foreground'
              }`}
            >
              Videos
            </button>
            <button
              onClick={() => setFilterType('audio')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                filterType === 'audio'
                  ? 'bg-primary text-primary-foreground font-semibold'
                  : 'text-muted hover:text-foreground'
              }`}
            >
              Audio
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm,audio/wav,audio/webm,audio/mpeg,audio/mp4,audio/ogg,application/pdf"
            className="hidden"
            onChange={handleFileChange}
          />
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              isAuthenticated ? fileInputRef.current?.click() : handleSimulatedUpload()
            }
            disabled={isUploading}
            className="gap-1.5"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            {isUploading ? 'Uploading...' : 'Upload New'}
          </Button>
        </div>

        {error && (
          <div
            role="alert"
            className="p-2.5 rounded-lg border border-danger/40 bg-danger/10 text-xs text-danger"
          >
            {error}
          </div>
        )}

        {/* Media Grid */}
        {isLoading && filtered.length === 0 ? (
          <div className="py-12 text-center text-xs font-mono text-muted">
            Loading workspace assets...
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[380px] overflow-y-auto pr-1">
            {filtered.map((item) => {
              const isSelected = selectedUrl === item.url;
              const isRawVideoThumb =
                item.fileType === 'video' && (!item.thumbnailUrl || item.thumbnailUrl === item.url);
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    onSelectMedia(item);
                    onClose();
                  }}
                  className={`group relative rounded-xl overflow-hidden border cursor-pointer transition-colors aspect-square bg-surface-elevated ${
                    isSelected
                      ? 'border-primary ring-2 ring-primary/40'
                      : 'border-border hover:border-primary/60'
                  }`}
                >
                  {item.fileType === 'audio' ? (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-surface-elevated to-surface">
                      <Volume2 className="w-8 h-8 text-primary" />
                      <span className="text-[9px] font-mono text-primary/80">AUDIO</span>
                    </div>
                  ) : isRawVideoThumb ? (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-surface-elevated to-surface">
                      <Film className="w-8 h-8 text-primary/70" />
                    </div>
                  ) : (
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity p-2 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                      <Badge
                        variant="outline"
                        className="bg-black/60 text-[9px] font-mono px-1.5 py-0 border-white/20"
                      >
                        {item.aspectRatio}
                      </Badge>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-primary fill-primary/20" />
                      )}
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-white truncate">{item.title}</p>
                      <p className="text-[9px] font-mono text-white/70">
                        {(item.sizeBytes / 1000000).toFixed(1)} MB
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
};
