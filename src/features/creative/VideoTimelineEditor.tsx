'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CopyPlus,
  Pause,
  Play,
  Redo2,
  Scissors,
  SkipBack,
  SkipForward,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export interface TimelineSegment {
  id: string;
  label: string;
  startSec: number;
  endSec: number;
}

export interface VideoTimelineEditorProps {
  durationSec: number;
  playheadSec: number;
  isPlaying: boolean;
  waveform: number[];
  segments: TimelineSegment[];
  activeSegmentId: string | null;
  trimStartSec: number;
  trimEndSec: number;
  canUndo: boolean;
  canRedo: boolean;
  metadata?: {
    fileName?: string;
    width: number;
    height: number;
    sizeBytes?: number;
    hasAudio: boolean;
    audioChannels?: number;
    sampleRate?: number;
  };
  onSeek: (sec: number) => void;
  onTogglePlay: () => void;
  onSelectSegment: (seg: TimelineSegment) => void;
  onSplitAtPlayhead: () => void;
  onDuplicateSegment: (id: string) => void;
  onMoveSegment: (id: string, dir: -1 | 1) => void;
  onDeleteSegment: (id: string) => void;
  onUndo: () => void;
  onRedo: () => void;
}

export const VideoTimelineEditor: React.FC<VideoTimelineEditorProps> = ({
  durationSec,
  playheadSec,
  isPlaying,
  waveform,
  segments,
  activeSegmentId,
  trimStartSec,
  trimEndSec,
  canUndo,
  canRedo,
  metadata,
  onSeek,
  onTogglePlay,
  onSelectSegment,
  onSplitAtPlayhead,
  onDuplicateSegment,
  onMoveSegment,
  onDeleteSegment,
  onUndo,
  onRedo,
}) => {
  const [zoom, setZoom] = useState<1 | 2 | 4>(1);
  const safeDur = Math.max(1, durationSec);
  const stepFrameSec = 1 / 24;

  const activeSeg = segments.find((s) => s.id === activeSegmentId) ?? segments[0] ?? null;

  return (
    <div className="p-3 rounded-xl border border-border bg-surface-elevated/60 space-y-3">
      {/* File Metadata Strip */}
      {metadata && (
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border/50 text-[10px] font-mono text-muted">
          <span className="font-semibold text-foreground truncate max-w-[240px]">
            {metadata.fileName || 'Local Source Video'}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="text-[10px] font-mono">
              {metadata.width}×{metadata.height}
            </Badge>
            <Badge variant="outline" className="text-[10px] font-mono">
              {safeDur.toFixed(1)}s
            </Badge>
            {metadata.sizeBytes ? (
              <Badge variant="outline" className="text-[10px] font-mono">
                {(metadata.sizeBytes / 1024 / 1024).toFixed(2)} MB
              </Badge>
            ) : null}
            <Badge variant="outline" className="text-[10px] font-mono">
              {metadata.hasAudio
                ? `Audio ${metadata.audioChannels || 2}ch @ ${metadata.sampleRate || 48000}Hz`
                : 'Muted / Video Only'}
            </Badge>
          </div>
        </div>
      )}

      {/* Transport + Frame Nav + Timeline Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onSeek(Math.max(0, Number((playheadSec - stepFrameSec).toFixed(3))))}
            aria-label="Step back 1 frame"
            className="h-7 px-2 text-[10px] font-mono"
          >
            <SkipBack className="w-3 h-3 mr-1" />
            -1f
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause source preview' : 'Play source preview'}
            className="h-7 px-2.5 text-[10px] font-mono"
          >
            {isPlaying ? <Pause className="w-3 h-3 mr-1" /> : <Play className="w-3 h-3 mr-1" />}
            {isPlaying ? 'Pause' : 'Play'}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              onSeek(Math.min(safeDur, Number((playheadSec + stepFrameSec).toFixed(3))))
            }
            aria-label="Step forward 1 frame"
            className="h-7 px-2 text-[10px] font-mono"
          >
            +1f
            <SkipForward className="w-3 h-3 ml-1" />
          </Button>
          <span className="text-[10px] font-mono text-primary ml-1">
            {playheadSec.toFixed(2)}s / {safeDur.toFixed(1)}s
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onSplitAtPlayhead}
            aria-label="Split active clip at playhead"
            className="h-7 px-2 text-[10px] font-mono gap-1"
          >
            <Scissors className="w-3 h-3" />
            <span>Split</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={!activeSeg}
            onClick={() => activeSeg && onDuplicateSegment(activeSeg.id)}
            aria-label="Duplicate active clip"
            className="h-7 px-2 text-[10px] font-mono gap-1"
          >
            <CopyPlus className="w-3 h-3" />
            <span>Dup</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={!canUndo}
            onClick={onUndo}
            aria-label="Undo timeline edit"
            className="h-7 px-2 text-[10px]"
          >
            <Undo2 className="w-3 h-3" />
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={!canRedo}
            onClick={onRedo}
            aria-label="Redo timeline edit"
            className="h-7 px-2 text-[10px]"
          >
            <Redo2 className="w-3 h-3" />
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setZoom((z) => (z === 1 ? 2 : z === 2 ? 4 : 1))}
            aria-label="Cycle timeline zoom"
            className="h-7 px-2 text-[10px] font-mono gap-1"
          >
            {zoom > 1 ? <ZoomOut className="w-3 h-3" /> : <ZoomIn className="w-3 h-3" />}
            <span>{zoom}x</span>
          </Button>
        </div>
      </div>

      {/* Scrollable Zoomed Waveform + Playhead Track */}
      <div className="overflow-x-auto pb-1">
        <div style={{ width: `${zoom * 100}%`, minWidth: '100%' }} className="space-y-1.5 relative">
          <div className="flex items-center justify-between text-[10px] font-mono text-muted">
            <span>100MS AUDIO ENVELOPE WAVEFORM</span>
            <span>
              Window: {trimStartSec.toFixed(1)}s → {trimEndSec.toFixed(1)}s (
              {Math.max(0.5, trimEndSec - trimStartSec).toFixed(1)}s)
            </span>
          </div>

          <div className="relative h-14 flex items-end gap-[2px] rounded-lg bg-background/80 p-1 border border-border/50">
            {waveform.map((amp, i) => {
              const barTime = (i / Math.max(1, waveform.length)) * safeDur;
              const inClip = barTime >= trimStartSec && barTime <= trimEndSec;
              return (
                <div
                  key={i}
                  onClick={() => onSeek(Number(barTime.toFixed(2)))}
                  title={`${barTime.toFixed(1)}s`}
                  className={`flex-1 rounded-t cursor-pointer transition-colors ${
                    inClip ? 'bg-primary' : 'bg-muted/30 hover:bg-muted/60'
                  }`}
                  style={{ height: `${Math.max(8, Math.round(amp * 46))}px` }}
                />
              );
            })}
            {/* Visual Playhead Marker */}
            <div
              aria-hidden="true"
              className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_rgba(35,199,173,0.9)] pointer-events-none"
              style={{ left: `${Math.min(100, Math.max(0, (playheadSec / safeDur) * 100))}%` }}
            />
          </div>

          {/* Accessible Keyboard Playhead Scrub Slider */}
          <input
            type="range"
            aria-label="Timeline playhead position"
            min={0}
            max={safeDur}
            step={0.05}
            value={Math.min(safeDur, Math.max(0, playheadSec))}
            onChange={(e) => onSeek(Number(e.target.value))}
            className="w-full accent-[#23C7AD] cursor-pointer"
          />
        </div>
      </div>

      {/* Multi-Segment Arrangement Strip */}
      {segments.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[10px] font-mono text-muted">
            TIMELINE SEGMENTS ({segments.length}) — Click to focus, reorder, duplicate, or remove
          </div>
          <div className="flex flex-wrap gap-2">
            {segments.map((seg, idx) => {
              const isActive = activeSeg?.id === seg.id;
              return (
                <div
                  key={seg.id}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[10px] font-mono transition-colors ${
                    isActive
                      ? 'border-primary bg-primary/15 text-foreground'
                      : 'border-border bg-background/70 text-muted hover:border-primary/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectSegment(seg)}
                    className="text-left font-semibold hover:text-primary"
                  >
                    #{idx + 1} {seg.label} ({seg.startSec.toFixed(1)}s–{seg.endSec.toFixed(1)}s)
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveSegment(seg.id, -1)}
                    disabled={idx === 0}
                    aria-label={`Move ${seg.label} left`}
                    className="p-0.5 hover:text-primary disabled:opacity-30"
                  >
                    <ArrowLeft className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveSegment(seg.id, 1)}
                    disabled={idx === segments.length - 1}
                    aria-label={`Move ${seg.label} right`}
                    className="p-0.5 hover:text-primary disabled:opacity-30"
                  >
                    <ArrowRight className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSegment(seg.id)}
                    disabled={segments.length <= 1}
                    aria-label={`Delete ${seg.label}`}
                    className="p-0.5 hover:text-danger disabled:opacity-30"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
