export interface MediaAsset {
  id: string;
  workspaceId: string;
  title: string;
  filename: string;
  fileType: 'image' | 'video' | 'audio';
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  aspectRatio: '16:9' | '9:16' | '1:1' | '4:5';
  url: string;
  thumbnailUrl: string;
  durationSeconds?: number;
  tags: string[];
  usedInPostIds: string[];
  createdAt: string;
}

export const INITIAL_MEDIA: MediaAsset[] = [
  {
    id: 'media_01',
    workspaceId: 'ws_summit',
    title: 'Alpine Peak Sunrise 4K',
    filename: 'alpine-peak-sunrise.jpg',
    fileType: 'image',
    mimeType: 'image/jpeg',
    sizeBytes: 3450000,
    width: 3840,
    height: 2160,
    aspectRatio: '16:9',
    url: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1600&auto=format&fit=crop&q=80',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400&auto=format&fit=crop&q=80',
    tags: ['landscape', 'outdoor', 'mountain', 'gear'],
    usedInPostIds: ['post-8821', 'post-8825'],
    createdAt: '2026-11-01T09:30:00Z',
  },
  {
    id: 'media_02',
    workspaceId: 'ws_summit',
    title: 'Colorado Ridge Expedition Video',
    filename: 'colorado-ridge-reel.mp4',
    fileType: 'video',
    mimeType: 'video/mp4',
    sizeBytes: 24800000,
    width: 1080,
    height: 1920,
    aspectRatio: '9:16',
    durationSeconds: 42,
    url: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=1080&auto=format&fit=crop&q=80',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=400&auto=format&fit=crop&q=80',
    tags: ['reel', 'shorts', 'video', 'colorado'],
    usedInPostIds: ['post-8822'],
    createdAt: '2026-11-03T14:15:00Z',
  },
  {
    id: 'media_03',
    workspaceId: 'ws_summit',
    title: 'Apex Hardshell Jacket Product Flatlay',
    filename: 'apex-jacket-flatlay.jpg',
    fileType: 'image',
    mimeType: 'image/jpeg',
    sizeBytes: 2150000,
    width: 2048,
    height: 2048,
    aspectRatio: '1:1',
    url: 'https://images.unsplash.com/photo-1544441893-675973e31985?w=1200&auto=format&fit=crop&q=80',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1544441893-675973e31985?w=400&auto=format&fit=crop&q=80',
    tags: ['product', 'apparel', 'studio', 'waterproof'],
    usedInPostIds: ['post-8823', 'post-8827'],
    createdAt: '2026-11-04T11:00:00Z',
  },
  {
    id: 'media_04',
    workspaceId: 'ws_summit',
    title: 'Glacier Traverse Climber Reel',
    filename: 'glacier-traverse-vertical.mp4',
    fileType: 'video',
    mimeType: 'video/mp4',
    sizeBytes: 31200000,
    width: 1080,
    height: 1920,
    aspectRatio: '9:16',
    durationSeconds: 58,
    url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1080&auto=format&fit=crop&q=80',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&auto=format&fit=crop&q=80',
    tags: ['climbing', 'glacier', 'extreme', 'shorts'],
    usedInPostIds: ['post-8824'],
    createdAt: '2026-11-05T16:20:00Z',
  },
  {
    id: 'media_05',
    workspaceId: 'ws_summit',
    title: 'Carabiner & Harness Detail Macro',
    filename: 'hardware-macro-detail.jpg',
    fileType: 'image',
    mimeType: 'image/jpeg',
    sizeBytes: 1850000,
    width: 2400,
    height: 2400,
    aspectRatio: '1:1',
    url: 'https://images.unsplash.com/photo-1522163182402-834f871fd851?w=1200&auto=format&fit=crop&q=80',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1522163182402-834f871fd851?w=400&auto=format&fit=crop&q=80',
    tags: ['macro', 'gear', 'carabiner', 'safety'],
    usedInPostIds: ['post-8826'],
    createdAt: '2026-11-06T10:45:00Z',
  },
  {
    id: 'media_06',
    workspaceId: 'ws_summit',
    title: 'Basecamp Dusk Twilight Landscape',
    filename: 'basecamp-twilight.jpg',
    fileType: 'image',
    mimeType: 'image/jpeg',
    sizeBytes: 4200000,
    width: 3840,
    height: 2160,
    aspectRatio: '16:9',
    url: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?w=1600&auto=format&fit=crop&q=80',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1510312305653-8ed496efae75?w=400&auto=format&fit=crop&q=80',
    tags: ['camping', 'tent', 'twilight', 'ambience'],
    usedInPostIds: ['post-8828'],
    createdAt: '2026-11-07T18:10:00Z',
  },
  {
    id: 'media_07',
    workspaceId: 'ws_summit',
    title: 'Rexora Universal Bull Vector Badge',
    filename: 'rexora-bull-symbol.svg',
    fileType: 'image',
    mimeType: 'image/svg+xml',
    sizeBytes: 42000,
    width: 800,
    height: 800,
    aspectRatio: '1:1',
    url: '/assets/branding/rexora-mark.svg',
    thumbnailUrl: '/assets/branding/rexora-mark.svg',
    tags: ['brand', 'logo', 'vector', 'identity'],
    usedInPostIds: [],
    createdAt: '2026-11-08T08:00:00Z',
  },
  {
    id: 'media_08',
    workspaceId: 'ws_summit',
    title: 'Trail Runner Ascending Ridgeline',
    filename: 'trail-runner-ascent.jpg',
    fileType: 'image',
    mimeType: 'image/jpeg',
    sizeBytes: 3100000,
    width: 1080,
    height: 1350,
    aspectRatio: '4:5',
    url: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=1200&auto=format&fit=crop&q=80',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=400&auto=format&fit=crop&q=80',
    tags: ['running', 'endurance', 'fitness', 'morning'],
    usedInPostIds: ['post-8829'],
    createdAt: '2026-11-08T12:00:00Z',
  },
];
