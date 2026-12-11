import {
  AutoClipFontPreset,
  CaptionFontId,
  CaptionPhraseCue,
  CaptionPosition,
  ClipFramingMode,
  CropFocusBias,
  SubtitleChaseStyle,
  TransitionStyle,
  resolveFontPreset,
} from './localAutoClipperPresets';

function hexToAssBgr(hex: string, alphaHex = '00'): string {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return `&H${alphaHex}ADC723`;
  const r = clean.slice(0, 2);
  const g = clean.slice(2, 4);
  const b = clean.slice(4, 6);
  return `&H${alphaHex}${b}${g}${r}`.toUpperCase();
}

function formatAssTime(sec: number): string {
  const clamped = Math.max(0, sec);
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = Math.floor(clamped % 60);
  const cs = Math.min(99, Math.round((clamped - Math.floor(clamped)) * 100));
  const pad = (n: number, w = 2) => String(n).padStart(w, '0');
  return `${hrs}:${pad(mins)}:${pad(secs)}.${pad(cs)}`;
}

/**
 * Compiles a styled ASS v4+ Karaoke / Word-Chasing subtitle script compatible with libass inside FFmpeg WASM.
 */
export function generateAssKaraokeSubtitles(params: {
  cues: CaptionPhraseCue[];
  width: number;
  height: number;
  fontPreset: AutoClipFontPreset;
  chaseStyle: SubtitleChaseStyle;
  position: CaptionPosition;
  accentHex: string;
  fontSizeScale: number;
}): string {
  const { cues, width, height, fontPreset, chaseStyle, position, accentHex, fontSizeScale } =
    params;
  const basePx = Math.round(
    (height >= 1000 ? 54 : 38) * Math.max(0.7, Math.min(1.5, fontSizeScale)),
  );
  const alignment = position === 'top' ? 8 : position === 'center' ? 5 : 2;
  const marginV = position === 'center' ? 40 : Math.round(height * 0.14);
  const borderStyle = chaseStyle === 'pill' ? 3 : 1;

  const primaryBgr = hexToAssBgr(accentHex, '00');
  const whiteBgr = '&H00FFFFFF';
  const outlineBgr = '&H0005090B';
  const backBgr = chaseStyle === 'pill' ? hexToAssBgr('#05090B', '22') : '&H80000000';

  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: ${width}
PlayResY: ${height}
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Chase,${fontPreset.assFontName},${basePx},${primaryBgr},${whiteBgr},${outlineBgr},${backBgr},-1,0,0,0,100,100,1,0,${borderStyle},4,2,${alignment},48,48,${marginV},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text`;

  const dialogues: string[] = [];

  const escapeAssWord = (raw: string) => raw.replace(/[{}]/g, '').replace(/\r?\n/g, ' ');

  for (const cue of cues) {
    if (chaseStyle === 'sweep') {
      const kTagged = cue.words
        .map((w) => {
          const cs = Math.max(8, Math.round((w.endSec - w.startSec) * 100));
          return `{\\kf${cs}}${escapeAssWord(w.word)}`;
        })
        .join(' ');
      dialogues.push(
        `Dialogue: 0,${formatAssTime(cue.startSec)},${formatAssTime(cue.endSec)},Chase,,0,0,0,,${kTagged}`,
      );
    } else if (chaseStyle === 'rapid') {
      for (const w of cue.words) {
        const popText = `{\\fscx114\\fscy114\\t(0,90,\\fscx100\\fscy100)}${escapeAssWord(w.word)}`;
        dialogues.push(
          `Dialogue: 0,${formatAssTime(w.startSec)},${formatAssTime(w.endSec)},Chase,,0,0,0,,${popText}`,
        );
      }
    } else {
      // Explicit per-word chase state for pill / bounce / underline / dual
      for (let activeIdx = 0; activeIdx < cue.words.length; activeIdx++) {
        const activeWord = cue.words[activeIdx]!;
        const lineText = cue.words
          .map((w, wIdx) => {
            const safeWord = escapeAssWord(w.word);
            if (wIdx === activeIdx) {
              if (chaseStyle === 'bounce') {
                return `{\\c${primaryBgr}\\fscx118\\fscy118}${safeWord}{\\r}`;
              }
              if (chaseStyle === 'underline') {
                return `{\\u1\\c${primaryBgr}}${safeWord}{\\u0\\r}`;
              }
              return `{\\c${primaryBgr}\\b1}${safeWord}{\\r}`;
            }
            return `{\\c${whiteBgr}\\alpha&H28&}${safeWord}{\\r}`;
          })
          .join(' ');
        dialogues.push(
          `Dialogue: 0,${formatAssTime(activeWord.startSec)},${formatAssTime(activeWord.endSec)},Chase,,0,0,0,,${lineText}`,
        );
      }
    }
  }

  return `${header}\n${dialogues.join('\n')}\n`;
}

export function formatSrtTime(sec: number): string {
  const totalMs = Math.round(Math.max(0, sec) * 1000);
  const hrs = Math.floor(totalMs / 3600000);
  const mins = Math.floor((totalMs % 3600000) / 60000);
  const secs = Math.floor((totalMs % 60000) / 1000);
  const ms = totalMs % 1000;
  const pad = (n: number, w = 2) => String(n).padStart(w, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)},${pad(ms, 3)}`;
}

function formatVttTime(sec: number): string {
  return formatSrtTime(sec).replace(',', '.');
}

/**
 * Generates WebVTT (.vtt) with native `<c>` active word timing tags.
 */
export function generateClipVttSubtitles(cues: CaptionPhraseCue[]): string {
  const blocks = cues.map((cue) => {
    const taggedWords = cue.words
      .map((w, idx) => (idx === 0 ? w.word : `<${formatVttTime(w.startSec)}><c>${w.word}</c>`))
      .join(' ');
    return `${formatVttTime(cue.startSec)} --> ${formatVttTime(cue.endSec)}\n${taggedWords}`;
  });
  return `WEBVTT\n\n${blocks.join('\n\n')}\n`;
}

export function getFramingFilter(
  framing: ClipFramingMode,
  cropFocus: CropFocusBias = 'center',
): {
  vf: string;
  aspectRatio: '9:16' | '4:5' | '1:1' | '16:9';
  width: number;
  height: number;
} {
  const xPosExpr =
    cropFocus === 'left' ? '(iw-ow)*0.15' : cropFocus === 'right' ? '(iw-ow)*0.85' : '(iw-ow)/2';

  switch (framing) {
    case '9x16-blur':
      return {
        vf: 'split[bg][fg];[bg]scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,boxblur=16:2[bgb];[fg]scale=720:-2:force_original_aspect_ratio=decrease[fgs];[bgb][fgs]overlay=(W-w)/2:(H-h)/2,setsar=1',
        aspectRatio: '9:16',
        width: 720,
        height: 1280,
      };
    case '9x16-split':
      return {
        vf: 'split[top][bot];[top]scale=720:640:force_original_aspect_ratio=increase,crop=720:640:0:0[t2];[bot]scale=720:640:force_original_aspect_ratio=increase,crop=720:640:(iw-720)/2:(ih-640)/2[b2];[t2][b2]vstack=inputs=2,setsar=1',
        aspectRatio: '9:16',
        width: 720,
        height: 1280,
      };
    case '4x5':
      return {
        vf: `scale=720:900:force_original_aspect_ratio=increase,crop=720:900:${xPosExpr}:(ih-oh)/2,setsar=1`,
        aspectRatio: '4:5',
        width: 720,
        height: 900,
      };
    case '1x1':
      return {
        vf: `scale=720:720:force_original_aspect_ratio=increase,crop=720:720:${xPosExpr}:(ih-oh)/2,setsar=1`,
        aspectRatio: '1:1',
        width: 720,
        height: 720,
      };
    case '16x9':
      return {
        vf: 'scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,setsar=1',
        aspectRatio: '16:9',
        width: 1280,
        height: 720,
      };
    case '9x16-crop':
    default:
      return {
        vf: `scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280:${xPosExpr}:(ih-oh)/2,setsar=1`,
        aspectRatio: '9:16',
        width: 720,
        height: 1280,
      };
  }
}

export function getSingleClipEdgeTransitionFilter(
  transition: TransitionStyle,
  durationSec: number,
  transDur: number,
): string | null {
  if (transition === 'cut' || durationSec <= 1.5) return null;
  const d = Math.min(0.45, Math.max(0.15, transDur * 0.6));
  const outStart = Math.max(0.5, Number((durationSec - d).toFixed(2)));
  if (transition === 'fadewhite') {
    return `fade=t=in:st=0:d=${d}:color=white,fade=t=out:st=${outStart}:d=${d}:color=white`;
  }
  return `fade=t=in:st=0:d=${d},fade=t=out:st=${outStart}:d=${d}`;
}

export function buildWebCodecsRecipePreview(params: {
  startSec: number;
  endSec: number;
  framing: ClipFramingMode;
  cropFocus?: CropFocusBias;
  transition?: TransitionStyle;
  fontId?: CaptionFontId;
  chaseStyle?: SubtitleChaseStyle;
  burnSubtitles?: boolean;
  segmentCount?: number;
}): string {
  const spec = getFramingFilter(params.framing, params.cropFocus ?? 'center');
  const font = resolveFontPreset(params.fontId ?? 'auto');
  const duration = Math.max(1, Number((params.endSec - params.startSec).toFixed(1)));
  const segCount = params.segmentCount ?? 1;
  const subPart =
    (params.burnSubtitles ?? true) && params.chaseStyle && params.chaseStyle !== 'off'
      ? `, canvas2d.subtitles(font=${font.label}, chase=${params.chaseStyle})`
      : '';

  if (segCount > 1) {
    return `webcodecs.pipeline(segments=${segCount}, framing=${spec.width}x${spec.height}, transition=${params.transition ?? 'zoomin'}${subPart}) -> mp4-muxer(MIT) rexora_reel.mp4`;
  }

  return `webcodecs.pipeline(ss=${params.startSec}s, duration=${duration}s, canvas=${spec.width}x${spec.height}${subPart}) -> mp4-muxer(MIT) rexora_short.mp4`;
}
