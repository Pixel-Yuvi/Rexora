// Auto-Clipper v2 Types, Framing/Transition Presets & Font Metadata

export type ClipFramingMode = '9x16-crop' | '9x16-blur' | '9x16-split' | '4x5' | '1x1' | '16x9';

export type CropFocusBias = 'left' | 'center' | 'right';

export type TransitionStyle =
  'cut' | 'fade' | 'zoomin' | 'slideleft' | 'slideup' | 'fadewhite' | 'radial' | 'pixelize';

export type CaptionFontId =
  'auto' | 'montserrat' | 'anton' | 'bebas' | 'jakarta' | 'inter' | 'jetbrains' | 'oswald';

export type SubtitleChaseStyle =
  'sweep' | 'pill' | 'bounce' | 'underline' | 'rapid' | 'dual' | 'off';

export type CaptionPosition = 'bottom' | 'center' | 'top';
export type CaptionCase = 'upper' | 'title' | 'natural';

export interface AutoClipFontPreset {
  id: Exclude<CaptionFontId, 'auto'>;
  label: string;
  tagline: string;
  cssFamily: string;
  assFontName: string;
  ttfFile: string;
  defaultAccentHex: string;
  recommendedFor: string;
}

export interface TransitionPreset {
  id: TransitionStyle;
  label: string;
  xfadeName: string | null;
  badge: string;
  description: string;
}

export interface SubtitleChasePreset {
  id: SubtitleChaseStyle;
  label: string;
  description: string;
  maxWordsPerCue: number;
}

export interface WordCue {
  word: string;
  startSec: number;
  endSec: number;
  energy: number;
}

export interface CaptionPhraseCue {
  index: number;
  startSec: number;
  endSec: number;
  text: string;
  words: WordCue[];
}

export interface DetectedHighlightClip {
  id: string;
  label: string;
  startSec: number;
  endSec: number;
  durationSec: number;
  viralScore: number;
  hookEnergy: number;
  snappedBoundary: boolean;
  reasonTags: string[];
  suggestedTitle: string;
  hookCaption: string;
  recommendedFontId: Exclude<CaptionFontId, 'auto'>;
  recommendedChaseStyle: Exclude<SubtitleChaseStyle, 'off'>;
}

export interface VideoAnalysisOptions {
  targetClipSec?: number;
  maxClips?: number;
  transcriptText?: string;
}

export interface VideoAnalysisResult {
  fileName?: string;
  mimeType?: string;
  sizeBytes?: number;
  durationSec: number;
  width: number;
  height: number;
  hasAudio: boolean;
  audioChannels?: number;
  sampleRate?: number;
  waveform: number[];
  envelope100ms: number[];
  clips: DetectedHighlightClip[];
}

export interface SubtitleRenderConfig {
  cues: CaptionPhraseCue[];
  fontId: CaptionFontId;
  recommendedFontId?: Exclude<CaptionFontId, 'auto'>;
  chaseStyle: SubtitleChaseStyle;
  position: CaptionPosition;
  casing: CaptionCase;
  accentHex: string;
  fontSizeScale: number;
  burnIntoVideo: boolean;
}

export interface RenderShortOptions {
  file: File;
  startSec: number;
  endSec: number;
  framing: ClipFramingMode;
  cropFocus?: CropFocusBias;
  transition?: TransitionStyle;
  transitionDurationSec?: number;
  resolutionScale?: '720p' | '1080p';
  subtitles?: SubtitleRenderConfig;
  hasAudio?: boolean;
  signal?: AbortSignal;
  onProgress?: (percent: number, stage: string) => void;
  onLog?: (line: string) => void;
}

export interface CompileReelOptions {
  file: File;
  segments: Array<{ startSec: number; endSec: number; label?: string }>;
  framing: ClipFramingMode;
  cropFocus?: CropFocusBias;
  transition: TransitionStyle;
  transitionDurationSec?: number;
  resolutionScale?: '720p' | '1080p';
  subtitles?: SubtitleRenderConfig;
  hasAudio?: boolean;
  signal?: AbortSignal;
  onProgress?: (percent: number, stage: string) => void;
  onLog?: (line: string) => void;
}

export interface RenderedShortResult {
  blob: Blob;
  url: string;
  filename: string;
  sizeBytes: number;
  aspectRatio: '9:16' | '4:5' | '1:1' | '16:9';
  width: number;
  height: number;
  durationSec: number;
  filterCommand: string;
  subtitlesBurned: boolean;
  codec?: string;
  audioIncluded?: boolean;
  audioNote?: string;
  encodedFrames?: number;
}

export const FONT_PRESETS: AutoClipFontPreset[] = [
  {
    id: 'montserrat',
    label: 'Hormozi Impact',
    tagline: 'Montserrat ExtraBold',
    cssFamily: '"Rexora Montserrat", "Plus Jakarta Sans", sans-serif',
    assFontName: 'Montserrat',
    ttfFile: 'Montserrat-ExtraBold.ttf',
    defaultAccentHex: '#23C7AD',
    recommendedFor: 'High-retention hooks & creator reels',
  },
  {
    id: 'anton',
    label: 'Shorts Punch',
    tagline: 'Anton Condensed Heavy',
    cssFamily: '"Rexora Anton", Impact, sans-serif',
    assFontName: 'Anton',
    ttfFile: 'Anton-Regular.ttf',
    defaultAccentHex: '#FACC15',
    recommendedFor: 'Rapid 1–3 word punchy edits',
  },
  {
    id: 'bebas',
    label: 'Creator Display',
    tagline: 'Bebas Neue Bold',
    cssFamily: '"Rexora Bebas", sans-serif',
    assFontName: 'Bebas Neue',
    ttfFile: 'BebasNeue-Regular.ttf',
    defaultAccentHex: '#EBAF54',
    recommendedFor: 'Cinematic, gaming & storytellers',
  },
  {
    id: 'jakarta',
    label: 'Clean SaaS',
    tagline: 'Plus Jakarta Sans',
    cssFamily: '"Rexora Jakarta", "Plus Jakarta Sans", sans-serif',
    assFontName: 'Plus Jakarta Sans',
    ttfFile: 'PlusJakartaSans-Bold.ttf',
    defaultAccentHex: '#23C7AD',
    recommendedFor: 'Founder explainers & product launches',
  },
  {
    id: 'inter',
    label: 'Podcast Clean',
    tagline: 'Inter Black',
    cssFamily: '"Rexora Inter", Inter, sans-serif',
    assFontName: 'Inter',
    ttfFile: 'Inter-Bold.ttf',
    defaultAccentHex: '#55A9DE',
    recommendedFor: 'Interviews, podcasts & clean clips',
  },
  {
    id: 'jetbrains',
    label: 'Terminal Code',
    tagline: 'JetBrains Mono Bold',
    cssFamily: '"Rexora JetBrains", "JetBrains Mono", monospace',
    assFontName: 'JetBrains Mono',
    ttfFile: 'JetBrainsMono-Bold.ttf',
    defaultAccentHex: '#14B88A',
    recommendedFor: 'Dev tutorials & AI engineering demos',
  },
  {
    id: 'oswald',
    label: 'Editorial Narrow',
    tagline: 'Oswald Condensed',
    cssFamily: '"Rexora Oswald", sans-serif',
    assFontName: 'Oswald',
    ttfFile: 'Oswald-Bold.ttf',
    defaultAccentHex: '#23C7AD',
    recommendedFor: 'News reactions & dual-frame clips',
  },
];

export const TRANSITION_PRESETS: TransitionPreset[] = [
  {
    id: 'cut',
    label: 'Hard Punch Cut',
    xfadeName: null,
    badge: '0ms',
    description: 'Zero-gap beat cut with subtle hook punch',
  },
  {
    id: 'zoomin',
    label: 'Zoom Punch',
    xfadeName: 'zoomin',
    badge: 'VIRAL',
    description: 'Dynamic zoom-in surge between moments',
  },
  {
    id: 'fade',
    label: 'Smooth Crossfade',
    xfadeName: 'fade',
    badge: 'CLEAN',
    description: 'Cinema dissolve across video & audio',
  },
  {
    id: 'slideleft',
    label: 'Whip Pan Left',
    xfadeName: 'slideleft',
    badge: 'WHIP',
    description: 'Horizontal kinetic slide transition',
  },
  {
    id: 'slideup',
    label: 'Shorts Swipe Up',
    xfadeName: 'slideup',
    badge: 'REEL',
    description: 'Vertical upward feed swipe cut',
  },
  {
    id: 'fadewhite',
    label: 'Flash Impact',
    xfadeName: 'fadewhite',
    badge: 'HOOK',
    description: 'High-retention crisp white flash cut',
  },
  {
    id: 'radial',
    label: 'Radial Sweep',
    xfadeName: 'radial',
    badge: 'CLOCK',
    description: 'Orbital clock sweep reveal',
  },
  {
    id: 'pixelize',
    label: 'Glitch Dissolve',
    xfadeName: 'pixelize',
    badge: 'TECH',
    description: 'Digital mosaic glitch cut',
  },
];

export const SUBTITLE_CHASE_PRESETS: SubtitleChasePreset[] = [
  {
    id: 'sweep',
    label: 'Karaoke Color Sweep',
    description: 'Smooth word-by-word color chase synced to vocal bursts',
    maxWordsPerCue: 4,
  },
  {
    id: 'pill',
    label: 'Active Pill Pop',
    description: 'Glowing pill capsule tracks each spoken word',
    maxWordsPerCue: 3,
  },
  {
    id: 'bounce',
    label: 'Bounce Word Scale',
    description: 'Active word scales + glows while trailing words dim',
    maxWordsPerCue: 3,
  },
  {
    id: 'underline',
    label: 'Underline Chase',
    description: 'Razor underline sweeps cleanly beneath active tokens',
    maxWordsPerCue: 4,
  },
  {
    id: 'rapid',
    label: 'Rapid 1-Word Punch',
    description: 'Fast single-word center/lower impact for Shorts',
    maxWordsPerCue: 1,
  },
  {
    id: 'dual',
    label: 'Dual-Line Clean',
    description: 'Balanced 2-line creator subtitle with soft chase highlight',
    maxWordsPerCue: 6,
  },
  {
    id: 'off',
    label: 'No Subtitles',
    description: 'Clean video render without burned caption overlays',
    maxWordsPerCue: 4,
  },
];

export const CAPTION_ACCENT_SWATCHES = [
  { label: 'Sovereign Teal', hex: '#23C7AD' },
  { label: 'Signal Gold', hex: '#FACC15' },
  { label: 'Growth Emerald', hex: '#14B88A' },
  { label: 'Telemetry Cyan', hex: '#55A9DE' },
  { label: 'Warm Brass', hex: '#EBAF54' },
  { label: 'Pure White', hex: '#FFFFFF' },
];

export function resolveFontPreset(
  fontId: CaptionFontId,
  recommendedFontId: Exclude<CaptionFontId, 'auto'> = 'montserrat',
): AutoClipFontPreset {
  const targetId = fontId === 'auto' ? recommendedFontId : fontId;
  return FONT_PRESETS.find((f) => f.id === targetId) ?? FONT_PRESETS[0]!;
}
