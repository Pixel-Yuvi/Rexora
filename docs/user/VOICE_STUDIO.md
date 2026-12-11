# Voice Studio

![Voice studio](../assets/screenshots/voice-studio-desktop.webp)

## 1. What it does

Records and edits voiceover on four tracks, applies studio presets, removes silence, and exports a WAV or WebM file. Audio stays on your device until you export or save it.

## 2. Recording

1. Open **Creative Studio**, then the **Voice Studio** tab.
2. Pick your input device.
3. Press record.

Your browser asks for microphone permission **at that moment**. Rexora never listens in the background and never prompts on page load.

## 3. Tracks

| Track | Use |
|---|---|
| Main Voice | The narration |
| Voice Layer | Second take, whispers, harmony |
| Music | Background bed |
| SFX | Stings and transitions |

Each track has its own volume and mute. The mixdown combines them.

## 4. Editing

| Action | Effect |
|---|---|
| Trim | Cut from either end |
| Split | Divide at the playhead |
| Cut middle selection | Remove a section and close the gap |
| Detect silence | Finds gaps below a threshold |
| Remove silence | Deletes the detected gaps in one action |

Silence detection uses a threshold of about −38 dB and a minimum gap of about 0.35 seconds. Lower the threshold in a noisy room.

## 5. Presets

| Preset | Best for |
|---|---|
| Clean Narration | Neutral, natural speech |
| Podcast Voice | Warm low end, gentle compression |
| Presentation | Clear and forward |
| Social Video Voiceover | Loud, energetic |
| Tutorial Voiceover | Even and steady |
| Interview Editing | Balanced two-person audio |

Each preset is a real filter and compressor chain, rendered offline, not a UI label.

## 6. Export

| Format | Detail |
|---|---|
| WAV | 16-bit PCM, 44.1 or 48 kHz, mono or stereo |
| WebM | Opus, through the browser recorder |

WAV is the safer choice for video editing. WebM is smaller for quick sharing.

## 7. Import

You can also import an existing file in WAV, MP3, M4A, OGG or WebM and edit it with the same tools.

## 8. Save to the library

Press **Save to Media Library** to attach the export to the workspace. Export by download to keep it local only.

## 9. Common problems

| Problem | Cause | Fix |
|---|---|---|
| No permission prompt | Blocked at browser or header level | Allow the microphone for the site; `Permissions-Policy` must say `microphone=(self)` |
| Recording is silent | Wrong input device | Choose another device |
| Harsh noise | Room and gain | Lower the input level and try Podcast Voice |
| Export is silent | Track muted in the mixdown | Check the track state before export |

## 10. Privacy

- Audio is captured in the browser and never streamed to a server.
- Only an export you save leaves your device.
- No speech is sent to any third-party model in this build.

## 11. Good practice

- Record 30 cm from the microphone, slightly off-axis.
- Do the first take standing; it sounds better.
- Keep one clean take and edit, rather than stacking many.
- Export WAV before you start editing video.
