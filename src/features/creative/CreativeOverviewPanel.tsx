'use client';

import React from 'react';
import {
  AudioWaveform,
  Box,
  Bot,
  Clapperboard,
  History,
  Scissors,
  ShieldCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { CreativeProjectDto } from '@/adapters/http-api-adapter';

export type CreativeStudioView = 'overview' | 'clipper' | 'voice' | 'motion' | 'ai' | 'history';

export interface CreativeOverviewPanelProps {
  onNavigate: (view: CreativeStudioView) => void;
  exportCount: number;
  savedProjects: CreativeProjectDto[];
  isAuthenticated: boolean;
}

export const CreativeOverviewPanel: React.FC<CreativeOverviewPanelProps> = ({
  onNavigate,
  exportCount,
  savedProjects,
  isAuthenticated,
}) => {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="border-border hover:border-primary/50 transition-colors">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Scissors className="w-4 h-4 text-primary" />
                <span>Local Video Clipper</span>
              </span>
              <Badge
                variant="outline"
                className="text-[10px] font-mono border-primary/40 text-primary"
              >
                WebCodecs MIT
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs">
              100ms speech-boundary detection, frame-stepped timeline, split/duplicate/reorder,
              captions &amp; local MP4 export.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <Button size="sm" onClick={() => onNavigate('clipper')} className="w-full text-xs">
              Open Video Clipper
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border hover:border-primary/50 transition-colors">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center justify-between">
              <span className="flex items-center gap-2">
                <AudioWaveform className="w-4 h-4 text-primary" />
                <span>Voice Studio</span>
              </span>
              <Badge
                variant="outline"
                className="text-[10px] font-mono border-primary/40 text-primary"
              >
                Web Audio PCM
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs">
              Explicit opt-in mic recorder, multi-track timeline, real Biquad/Compressor presets,
              silence removal &amp; WAV/WebM export.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <Button size="sm" onClick={() => onNavigate('voice')} className="w-full text-xs">
              Open Voice Studio
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border hover:border-primary/50 transition-colors">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Clapperboard className="w-4 h-4 text-primary" />
                <span>Motion Templates</span>
              </span>
              <Badge variant="outline" className="text-[10px] font-mono">
                Bang Motion MIT
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs">
              Parametric 16:9, 9:16, 4:5 &amp; 1:1 promos + HTML5/GSAP templates with WebM export
              and Content Studio handoff.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onNavigate('motion')}
              className="w-full text-xs"
            >
              Open Motion Studio
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border hover:border-primary/50 transition-colors">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-primary" />
                <span>AI Media Creation</span>
              </span>
              <Badge variant="outline" className="text-[10px] font-mono">
                Free + Explicit Opt-In
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs">
              Browser dictation, `.srt`/`.vtt` import, filler scanner, voiceover scripts, chapters
              &amp; optional Beichen routing.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onNavigate('ai')}
              className="w-full text-xs"
            >
              Open AI Creation
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border hover:border-primary/50 transition-colors">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center justify-between">
              <span className="flex items-center gap-2">
                <History className="w-4 h-4 text-primary" />
                <span>Exports &amp; Projects</span>
              </span>
              <Badge variant="outline" className="text-[10px] font-mono">
                {exportCount} Export(s)
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs">
              {isAuthenticated
                ? `${savedProjects.length} saved cloud project(s) in workspace PostgreSQL.`
                : 'Demo Sandbox uses temporary browser storage until saved to an authenticated workspace.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onNavigate('history')}
              className="w-full text-xs"
            >
              View History &amp; Projects
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border bg-surface-elevated/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Box className="w-4 h-4 text-muted" />
                <span>Blender 3D &amp; Local FFmpeg</span>
              </span>
              <Badge variant="outline" className="text-[10px] font-mono text-muted">
                Host CLI Not Installed
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs">
              Blender skill &amp; local FFmpeg filtergraph recipes are ready; `blender.exe` and
              native `ffmpeg` are optional host tools not bundled in the web app.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-primary">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Zero GPL WASM • Zero Auto Cloud Uploads</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
