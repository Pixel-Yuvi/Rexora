# Video Clipper

![Video clipper](../assets/screenshots/clipper-studio-desktop.webp)

## 1. What it does

Turns one long video into short vertical clips, on your own computer. Cutting, reframing, subtitle burn-in and MP4 export all happen in the browser. The source file is **not uploaded**.

## 2. Requirements

| Item | Needed |
|---|---|
| Browser | Chrome or Edge on desktop for hardware H.264 encoding |
| Format | MP4, MOV, WebM or M4V |
| Size | Up to 500 MB per file |
| Memory | More free RAM for longer clips |

## 3. Import

1. Open **Creative Studio**, then the **Video Clipper** tab.
2. Drop a file on the ingest area, or press **Generate Test Video** to try the pipeline without your own file.

The first analysis pass builds a waveform from the audio so you can see where speech happens.

## 4. Trim and split

| Action | Effect |
|---|---|
| Trim | Shorten from either end |
| Split at playhead | Divide into two segments |
| Duplicate | Copy a segment |
| Reorder | Drag a segment to a new position |
| Undo / Redo | Up to 15 steps |

Frame stepping moves one frame at a time, which matters for cutting on a word.

## 5. Reframe

| Format | Use |
|---|---|
| 9:16 Smart Crop | Reels, Shorts, TikTok-style vertical |
| 9:16 Blur Stack | Vertical with a blurred background |
| 9:16 Split Reaction | Two stacked panels |
| 4:5 Feed Portrait | Instagram feed |
| 1:1 Square | Universal square |
| 16:9 Landscape | YouTube standard |

Choose a focal bias, centre, left or right, when the subject is off-centre.

## 6. Subtitles

Six animation styles: sweep, bounce-word, pill-highlight, glow-fade, karaoke-lead and underline-slide. Subtitles are burned into the video, and you can also export them separately:

| Format | Use |
|---|---|
| `.srt` | Most platforms and editors |
| `.vtt` | Web players |
| `.ass` | Full styling control |

Only use text you have the right to display. A transcript from a song is not yours to burn in.

## 7. Render

Press **Render Short**. The pipeline:

1. decodes video frames,
2. draws each frame on a canvas at the target ratio,
3. draws the subtitle overlay,
4. encodes H.264 video and AAC audio,
5. muxes them into an MP4.

You can cancel a render. If encoding fails, Rexora reports the failure and does not produce a broken file.

## 8. Save or download

| Action | Result |
|---|---|
| Download | File goes to your computer only |
| Save to Media Library | Uploads the export to your workspace storage |

## 9. Why a render can fail

| Message | Cause |
|---|---|
| Encoder not available | Browser lacks H.264 support |
| Out of memory | Clip too long for available RAM |
| Decode error | Unusual codec inside the container |
| Audio missing | Source has no audio track, or a codec the browser cannot decode |

## 10. Quality settings

Presets trade speed against file size. A fast preset is fine for review; use a slower preset for the final cut.

## 11. Good practice

- Keep your original file. The browser cannot recover a deleted source.
- Clip 30 to 60 seconds at a time.
- Check the first three seconds; that is what decides whether someone watches.
- Export subtitles as a file too, so you can fix a typo without re-rendering.

## 12. What it does not do

- No multi-camera editing.
- No colour grading beyond presets.
- No cloud rendering.
- No automatic transcription in this build; paste or import a transcript instead.
