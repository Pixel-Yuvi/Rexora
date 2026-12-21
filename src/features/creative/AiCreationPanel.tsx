'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Languages,
  ListChecks,
  Loader2,
  Mic,
  MicOff,
  Scissors,
  Sparkles,
  Upload,
  Volume2,
  Wand2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { httpCreativeAiService } from '@/adapters/http-api-adapter';
import {
  generateClipSrtSubtitles,
  generateClipVttSubtitles,
  buildChasingCaptionCues,
} from '@/services/localAutoClipper';
import { probeVoiceCapabilities } from '@/services/voiceStudioAudio';

type CreativeTask =
  | 'voiceover_script'
  | 'transcript_polish'
  | 'chapter_markers'
  | 'podcast_summary'
  | 'cleanup_suggestions'
  | 'translate_transcript';

export interface AiCreationPanelProps {
  workspaceId: string;
  isAuthenticated: boolean;
  initialText?: string;
  onApplyToClipperCaptions: (text: string) => void;
  onSendToVoiceTeleprompter: (text: string) => void;
  addToast: (toast: { type: 'success' | 'error' | 'info'; title: string; message: string }) => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const AiCreationPanel: React.FC<AiCreationPanelProps> = ({
  workspaceId,
  isAuthenticated,
  initialText = '',
  onApplyToClipperCaptions,
  onSendToVoiceTeleprompter,
  addToast,
}) => {
  const caps = useMemo(() => probeVoiceCapabilities(), []);
  const [sourceText, setSourceText] = useState<string>(initialText);
  const [task, setTask] = useState<CreativeTask>('voiceover_script');
  const [provider, setProvider] = useState<'free' | 'beichen'>('free');
  const [beichenModel, setBeichenModel] = useState<'deepseek-v4.1-flash' | 'deepseek-v4-pro'>(
    'deepseek-v4.1-flash',
  );
  const [targetLanguage, setTargetLanguage] = useState<string>('Spanish');
  const [durationSec, setDurationSec] = useState<number>(30);

  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [resultText, setResultText] = useState<string>('');
  const [resultItems, setResultItems] = useState<string[]>([]);
  const [resultMeta, setResultMeta] = useState<{
    providerUsed: string;
    modelUsed: string;
    capabilitiesNote: string;
  } | null>(null);

  const [isDictating, setIsDictating] = useState<boolean>(false);
  const [dictationLang, setDictationLang] = useState<string>('en-US');
  const [dictationError, setDictationError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const transcriptFileRef = useRef<HTMLInputElement | null>(null);

  const fillerMatches = useMemo(() => {
    const matches = sourceText.match(/\b(um+|uh+|er+|ah+|you know|basically|actually)\b/gi) || [];
    return matches;
  }, [sourceText]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleToggleDictation = () => {
    setDictationError(null);
    if (isDictating) {
      recognitionRef.current?.stop();
      setIsDictating(false);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      setDictationError(
        'Browser Web Speech API (SpeechRecognition) is unavailable here. Import or type a transcript directly.',
      );
      return;
    }

    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = dictationLang;
    rec.onresult = (ev) => {
      let appended = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        if (ev.results[i]?.isFinal) {
          appended += `${ev.results[i]?.[0]?.transcript || ''} `;
        }
      }
      if (appended.trim()) {
        setSourceText((prev) =>
          prev.trim() ? `${prev.trim()} ${appended.trim()}` : appended.trim(),
        );
      }
    };
    rec.onerror = (ev) => {
      setDictationError(`Dictation stopped: ${ev.error}`);
      setIsDictating(false);
    };
    rec.onend = () => {
      setIsDictating(false);
    };
    recognitionRef.current = rec;
    try {
      rec.start();
      setIsDictating(true);
    } catch (err) {
      setDictationError(err instanceof Error ? err.message : 'Unable to start speech recognition.');
      setIsDictating(false);
    }
  };

  const handleRemoveFillersLocally = () => {
    const cleaned = sourceText
      .replace(/\b(um+|uh+|er+|ah+|you know,?\s+|basically,?\s+)\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
    setSourceText(cleaned);
    addToast({
      type: 'info',
      title: 'Fillers Stripped Locally',
      message: 'Removed detected filler tokens.',
    });
  };

  const handleImportTranscript = async (file: File) => {
    try {
      if (file.size > 5 * 1024 * 1024) {
        throw new Error('Transcript file exceeds 5 MB limit.');
      }
      const raw = await file.text();
      const cleaned = raw
        .replace(/^WEBVTT.*$/gm, '')
        .replace(/^\d+$/gm, '')
        .replace(/\d{2}:\d{2}:\d{2}[.,]\d{3}\s*-->\s*\d{2}:\d{2}:\d{2}[.,]\d{3}.*$/gm, '')
        .replace(/\s+/g, ' ')
        .trim();
      setSourceText(cleaned);
      addToast({
        type: 'success',
        title: 'Transcript Imported',
        message: `Loaded text from ${file.name}.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Transcript Import Failed',
        message: err instanceof Error ? err.message : 'Unable to read transcript file.',
      });
    }
  };

  const handleRunAiTask = async () => {
    if (sourceText.trim().length < 3) {
      addToast({
        type: 'info',
        title: 'Input Needed',
        message: 'Provide at least 3 characters of script or transcript.',
      });
      return;
    }
    setIsRunning(true);
    try {
      if (isAuthenticated) {
        const res = await httpCreativeAiService.runCreativeAssist(workspaceId, {
          task,
          sourceText,
          targetLanguage,
          durationSeconds: durationSec,
          provider,
          ...(provider === 'beichen' ? { model: beichenModel } : {}),
        });
        setResultText(res.outputText);
        setResultItems(res.items);
        setResultMeta({
          providerUsed: res.providerUsed,
          modelUsed: res.modelUsed,
          capabilitiesNote: res.capabilitiesNote,
        });
      } else {
        // Explicit sandbox local deterministic processing (no silent external API calls)
        const cleaned = sourceText
          .replace(/\b(um+|uh+|er+|ah+|you know,?\s+|basically,?\s+)\b/gi, '')
          .replace(/\s+/g, ' ')
          .trim();
        const sentences = cleaned.split(/(?<=[.!?])\s+/).filter(Boolean);
        let out = cleaned;
        let items: string[] = [];

        if (task === 'chapter_markers') {
          const count = Math.min(Math.max(2, sentences.length), 5);
          const step = Math.floor(Math.max(10, durationSec) / count);
          items = Array.from({ length: count }, (_, idx) => {
            const sec = idx * step;
            return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')} — ${(sentences[idx] || `Section ${idx + 1}`).slice(0, 48)}`;
          });
          out = items.join('\n');
        } else if (task === 'podcast_summary') {
          out = `Episode Summary: ${sentences.slice(0, 2).join(' ') || cleaned.slice(0, 180)}`;
          items = [
            `Word count: ${cleaned.split(/\s+/).length}`,
            `Filler tokens removed: ${fillerMatches.length}`,
          ];
        } else if (task === 'cleanup_suggestions') {
          items = [
            `Detected ${fillerMatches.length} filler token(s).`,
            'Apply Voice Studio 85Hz high-pass filter & silence removal for crisp pacing.',
          ];
          out = cleaned;
        } else if (task === 'translate_transcript') {
          out = cleaned;
          items = [
            `Sign in with a configured AI provider endpoint in server/.env to run live ${targetLanguage} translation.`,
          ];
        } else if (task === 'voiceover_script') {
          out = `[00:00 HOOK]\n${(sentences[0] || cleaned).slice(0, 90)}\n\n[00:05 BODY]\n${cleaned}\n\n[OUTRO CTA]\nCreated in Rexora Creative Studio.`;
          items = [`Target read length: ~${durationSec}s`];
        }

        setResultText(out);
        setResultItems(items);
        setResultMeta({
          providerUsed: 'deterministic_local',
          modelUsed: 'rexora-sandbox-analyzer',
          capabilitiesNote: 'Demo sandbox local text analyzer (zero paid API spend).',
        });
      }
    } catch (err) {
      addToast({
        type: 'error',
        title: 'AI Media Assist Failed',
        message: err instanceof Error ? err.message : 'Unable to run creative AI request.',
      });
    } finally {
      setIsRunning(false);
    }
  };

  const handleBrowserSpeechPreview = () => {
    const text = (resultText || sourceText).trim();
    if (!text) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      addToast({
        type: 'error',
        title: 'SpeechSynthesis Unavailable',
        message: 'Browser TTS preview is not supported here.',
      });
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.slice(0, 500));
    window.speechSynthesis.speak(utter);
  };

  const handleDownloadTimedCaptions = (format: 'srt' | 'vtt') => {
    const text = (resultText || sourceText).trim();
    if (!text) return;
    const cues = buildChasingCaptionCues({
      durationSec: Math.max(5, durationSec),
      scriptText: text,
      chaseStyle: 'sweep',
      casing: 'natural',
    });
    const content =
      format === 'srt' ? generateClipSrtSubtitles(cues) : generateClipVttSubtitles(cues);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rexora_transcript.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 space-y-5">
        <Card className="border-border">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="text-sm font-semibold flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-primary" />
                <span>1. Transcript, Dictation &amp; Filler Scanner</span>
              </span>
              <Badge variant="outline" className="text-[10px] font-mono">
                {fillerMatches.length} filler(s)
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs">
              Import `.srt`/`.vtt`/`.txt`, dictate via browser Web Speech API, or draft voiceover
              scripts.
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-4 space-y-3">
            {dictationError && (
              <div
                role="alert"
                className="p-2.5 rounded-lg border border-warning/40 bg-warning/10 text-xs text-warning"
              >
                {dictationError}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Dictation language"
                value={dictationLang}
                onChange={(e) => setDictationLang(e.target.value)}
                disabled={isDictating}
                className="h-8 rounded-md border border-border bg-background px-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="en-US">English (US)</option>
                <option value="en-IN">English (India)</option>
                <option value="hi-IN">Hindi (IN)</option>
                <option value="es-ES">Spanish</option>
                <option value="fr-FR">French</option>
                <option value="de-DE">German</option>
              </select>
              <Button
                type="button"
                size="sm"
                variant={isDictating ? 'destructive' : 'outline'}
                onClick={handleToggleDictation}
                disabled={!caps.supportsSpeechRecognition && !isDictating}
                className="gap-1.5 text-xs"
              >
                {isDictating ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                <span>
                  {isDictating
                    ? 'Stop Dictation'
                    : caps.supportsSpeechRecognition
                      ? 'Live Browser Dictation'
                      : 'Web Speech Unavailable'}
                </span>
              </Button>
              <input
                ref={transcriptFileRef}
                type="file"
                accept=".txt,.srt,.vtt"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.currentTarget.value = '';
                  if (f) void handleImportTranscript(f);
                }}
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => transcriptFileRef.current?.click()}
                className="gap-1.5 text-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Import .SRT / .VTT / .TXT</span>
              </Button>
              {fillerMatches.length > 0 && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleRemoveFillersLocally}
                  className="gap-1 text-xs"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>Strip Fillers ({fillerMatches.length})</span>
                </Button>
              )}
            </div>

            <Textarea
              rows={7}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="Paste speech transcript, bullet notes, or voiceover draft here..."
              className="text-xs font-sans leading-relaxed"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="text-[10px] font-mono text-muted block mb-1">AI Media Task</label>
                <select
                  aria-label="AI Media Task"
                  value={task}
                  onChange={(e) => setTask(e.target.value as CreativeTask)}
                  className="w-full px-2.5 py-2 rounded-lg border border-border bg-surface-elevated text-xs font-mono"
                >
                  <option value="voiceover_script">Voiceover Script</option>
                  <option value="transcript_polish">Polish &amp; Remove Fillers</option>
                  <option value="chapter_markers">Generate Chapter Markers</option>
                  <option value="podcast_summary">Podcast / Episode Summary</option>
                  <option value="cleanup_suggestions">Audio Cleanup Suggestions</option>
                  <option value="translate_transcript">Translate Transcript</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-mono text-muted block mb-1">
                  {task === 'translate_transcript' ? 'Target Language' : 'Target Duration (sec)'}
                </label>
                {task === 'translate_transcript' ? (
                  <Input
                    value={targetLanguage}
                    onChange={(e) => setTargetLanguage(e.target.value)}
                    placeholder="Spanish, Hindi, French..."
                    className="text-xs"
                  />
                ) : (
                  <Input
                    type="number"
                    min={10}
                    max={600}
                    value={durationSec}
                    onChange={(e) => setDurationSec(Number(e.target.value) || 30)}
                    className="text-xs font-mono"
                  />
                )}
              </div>
            </div>

            {/* Explicit Provider Selection: Free Default vs Beichen Opt-In */}
            <div className="p-2.5 rounded-xl border border-border bg-surface-elevated/60 space-y-2">
              <div className="text-[10px] font-mono text-muted">
                AI PROVIDER ROUTING (NO SILENT PAID FALLBACK)
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setProvider('free')}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-colors ${
                    provider === 'free'
                      ? 'border-primary bg-primary/15 text-foreground font-semibold'
                      : 'border-border bg-background text-muted'
                  }`}
                >
                  Free Default (OFM / Local)
                </button>
                <button
                  type="button"
                  onClick={() => setProvider('beichen')}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-colors ${
                    provider === 'beichen'
                      ? 'border-warning bg-warning/15 text-foreground font-semibold'
                      : 'border-border bg-background text-muted'
                  }`}
                >
                  Beichen Explicit Opt-In (Paid Text Model)
                </button>
              </div>
              {provider === 'beichen' && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-warning">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Beichen is explicitly selected (paid balance via backend BEICHEN_API_KEY).
                      Text tasks only — not audio cloning.
                    </span>
                  </div>
                  <select
                    aria-label="Beichen model"
                    value={beichenModel}
                    onChange={(e) =>
                      setBeichenModel(e.target.value as 'deepseek-v4.1-flash' | 'deepseek-v4-pro')
                    }
                    className="w-full px-2 py-1.5 rounded-lg border border-border bg-background text-xs font-mono"
                  >
                    <option value="deepseek-v4.1-flash">beichen/deepseek-v4.1-flash</option>
                    <option value="deepseek-v4-pro">beichen/deepseek-v4-pro</option>
                  </select>
                </div>
              )}
            </div>

            <Button
              type="button"
              onClick={handleRunAiTask}
              disabled={isRunning}
              className="w-full gap-1.5 text-xs"
            >
              {isRunning ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>{isRunning ? 'Processing Creative Task...' : 'Run AI Creative Assist'}</span>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Right: AI Output, Caption Timing Export & Studio Handoff */}
      <div className="lg:col-span-6 space-y-5">
        <Card className="border-border">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="text-sm font-semibold flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <ListChecks className="w-4 h-4 text-primary" />
                <span>2. Studio Script, Chapters &amp; Caption Output</span>
              </span>
              {resultMeta && (
                <Badge
                  variant="outline"
                  className="text-[10px] font-mono border-primary/40 text-primary"
                >
                  {resultMeta.modelUsed}
                </Badge>
              )}
            </CardTitle>
            <CardDescription className="text-xs">
              {resultMeta?.capabilitiesNote ||
                'Outputs connect directly into Video Clipper captions and Voice Studio teleprompter.'}
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-4 space-y-3">
            <Textarea
              rows={8}
              value={resultText}
              onChange={(e) => setResultText(e.target.value)}
              placeholder="Generated voiceover script, cleaned transcript, chapters, or summary will appear here..."
              className="text-xs leading-relaxed"
            />

            {resultItems.length > 0 && (
              <div className="p-2.5 rounded-lg border border-border bg-surface-elevated/60 space-y-1">
                <div className="text-[10px] font-mono text-primary font-semibold">
                  STRUCTURED NOTES
                </div>
                {resultItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="text-[11px] font-mono text-foreground flex items-start gap-1.5"
                  >
                    <CheckCircle2 className="w-3 h-3 text-primary shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={!(resultText || sourceText).trim()}
                onClick={() => onApplyToClipperCaptions((resultText || sourceText).trim())}
                className="gap-1.5 text-xs"
              >
                <Scissors className="w-3.5 h-3.5" />
                <span>Send to Clipper Captions</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={!(resultText || sourceText).trim()}
                onClick={() => onSendToVoiceTeleprompter((resultText || sourceText).trim())}
                className="gap-1.5 text-xs"
              >
                <Mic className="w-3.5 h-3.5" />
                <span>Send to Voice Teleprompter</span>
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/40">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={!(resultText || sourceText).trim()}
                onClick={() => handleDownloadTimedCaptions('srt')}
                className="text-xs font-mono"
              >
                Export .SRT
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={!(resultText || sourceText).trim()}
                onClick={() => handleDownloadTimedCaptions('vtt')}
                className="text-xs font-mono"
              >
                Export .VTT
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={!(resultText || sourceText).trim()}
                onClick={handleBrowserSpeechPreview}
                title="Browser SpeechSynthesis read-aloud preview only (does not generate an audio file)"
                className="text-xs gap-1"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Speak Preview</span>
              </Button>
            </div>
            <p className="text-[10px] font-mono text-muted flex items-center gap-1.5">
              <Languages className="w-3 h-3 shrink-0 text-primary" />
              <span>
                Speak Preview uses local browser SpeechSynthesis for script timing only — record
                real voice takes in Voice Studio.
              </span>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
