import React, { useState } from 'react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useDemoStore } from '@/store/demo-store';
import type { MediaAsset } from '@/mocks';
import { UploadCloud, CheckCircle2 } from 'lucide-react';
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
  const { media, uploadMedia } = useDemoStore();
  const { addToast } = useToast();
  const [filterType, setFilterType] = useState<'all' | 'image' | 'video'>('all');
  const [isUploading, setIsUploading] = useState(false);

  const filtered = media.filter((m) => filterType === 'all' || m.fileType === filterType);

  const handleSimulatedUpload = () => {
    setIsUploading(true);
    setTimeout(() => {
      const newAsset = uploadMedia({
        title: 'New Staging Camera Asset',
        filename: `camera-shoot-${Date.now().toString().slice(-4)}.jpg`,
        fileType: 'image',
        aspectRatio: '16:9',
        url: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=1200&auto=format&fit=crop&q=80',
        thumbnailUrl: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=400&auto=format&fit=crop&q=80',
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

  return (
    <Modal open={open} onClose={onClose} title="Select Asset from Media Vault" size="xl">
      <div className="space-y-4">
        {/* Top Controls: Filter & Upload Simulator */}
        <div className="flex items-center justify-between pb-2 border-b border-border">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                filterType === 'all' ? 'bg-primary text-primary-foreground font-semibold' : 'text-muted hover:text-foreground'
              }`}
            >
              All Assets ({media.length})
            </button>
            <button
              onClick={() => setFilterType('image')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                filterType === 'image' ? 'bg-primary text-primary-foreground font-semibold' : 'text-muted hover:text-foreground'
              }`}
            >
              Images
            </button>
            <button
              onClick={() => setFilterType('video')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                filterType === 'video' ? 'bg-primary text-primary-foreground font-semibold' : 'text-muted hover:text-foreground'
              }`}
            >
              Videos
            </button>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={handleSimulatedUpload}
            disabled={isUploading}
            className="gap-1.5"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            {isUploading ? 'Uploading...' : 'Upload New'}
          </Button>
        </div>

        {/* Media Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[380px] overflow-y-auto pr-1">
          {filtered.map((item) => {
            const isSelected = selectedUrl === item.url;
            return (
              <div
                key={item.id}
                onClick={() => {
                  onSelectMedia(item);
                  onClose();
                }}
                className={`group relative rounded-xl overflow-hidden border cursor-pointer transition-all aspect-square bg-surface-elevated ${
                  isSelected
                    ? 'border-primary ring-2 ring-primary/40'
                    : 'border-border hover:border-primary/60'
                }`}
              >
                <img
                  src={item.thumbnailUrl}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity p-2 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <Badge variant="outline" className="bg-black/60 text-[9px] font-mono px-1.5 py-0 border-white/20">
                      {item.aspectRatio}
                    </Badge>
                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 text-primary fill-primary/20" />
                    )}
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-white truncate">{item.title}</p>
                    <p className="text-[9px] font-mono text-white/70">{(item.sizeBytes / 1000000).toFixed(1)} MB</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
};
