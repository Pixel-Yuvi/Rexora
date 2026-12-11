'use client';

import React from 'react';
import { AlertTriangle, Download, Film, FolderKanban, Send, Trash2, Volume2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { CreativeProjectDto } from '@/adapters/http-api-adapter';

export interface StudioExportHistoryItem {
  id: string;
  source: 'clipper' | 'voice' | 'motion';
  title: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  durationSec: number;
  aspectRatio?: string;
  width?: number;
  height?: number;
  url: string;
  createdAt: string;
}

export interface ExportHistoryPanelProps {
  exportsList: StudioExportHistoryItem[];
  savedProjects: CreativeProjectDto[];
  isAuthenticated: boolean;
  hasUnsavedLocalChanges: boolean;
  onSaveProjectSnapshot: () => Promise<void>;
  onLoadProject: (proj: CreativeProjectDto) => void;
  onDeleteProject: (projectId: string) => Promise<void>;
  onSaveExportToVault: (item: StudioExportHistoryItem, openInComposer: boolean) => Promise<void>;
}

export const ExportHistoryPanel: React.FC<ExportHistoryPanelProps> = ({
  exportsList,
  savedProjects,
  isAuthenticated,
  hasUnsavedLocalChanges,
  onSaveProjectSnapshot,
  onLoadProject,
  onDeleteProject,
  onSaveExportToVault,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Verified Local Exports (7 cols) */}
      <Card className="lg:col-span-7 border-border">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Film className="w-4 h-4 text-primary" />
              <span>Session Export History ({exportsList.length})</span>
            </span>
            <Badge variant="outline" className="text-[10px] font-mono">
              On-Device Verified Blobs
            </Badge>
          </CardTitle>
          <CardDescription className="text-xs">
            Source media never leaves your device until you explicitly click Save to Vault.
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-4 space-y-3">
          {exportsList.length === 0 ? (
            <div className="p-8 rounded-xl border border-dashed border-border text-center text-xs font-mono text-muted">
              No exports generated yet in this session. Render an MP4 in Video Clipper, export
              WAV/WebM in Voice Studio, or export Motion WebM.
            </div>
          ) : (
            exportsList.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-xl border border-border bg-surface-elevated/50 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-foreground">{item.title}</div>
                    <div className="text-[10px] font-mono text-muted">
                      {item.filename} • {(item.sizeBytes / 1024).toFixed(1)} KB •{' '}
                      {item.durationSec.toFixed(1)}s
                      {item.width && item.height ? ` • ${item.width}×${item.height}` : ''}
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className="text-[10px] font-mono uppercase border-primary/40 text-primary"
                  >
                    {item.source}
                  </Badge>
                </div>

                {item.mimeType.startsWith('audio/') ? (
                  <audio src={item.url} controls className="w-full" />
                ) : (
                  <video
                    src={item.url}
                    controls
                    className="w-full max-h-48 rounded-lg bg-black border border-border/50"
                  />
                )}

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const a = document.createElement('a');
                      a.href = item.url;
                      a.download = item.filename;
                      a.click();
                    }}
                    className="gap-1 text-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Save to Computer</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void onSaveExportToVault(item, true)}
                    className="gap-1 text-xs"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Save to Media Library &amp; Studio</span>
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Right: Creative Projects Persistence (5 cols) */}
      <Card className="lg:col-span-5 border-border">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <FolderKanban className="w-4 h-4 text-primary" />
            <span>Workspace Creative Projects</span>
          </CardTitle>
          <CardDescription className="text-xs">
            Save and restore Clipper timelines, scripts, and motion presets in your workspace.
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-4 space-y-3">
          {hasUnsavedLocalChanges && (
            <div className="p-2.5 rounded-lg border border-warning/40 bg-warning/10 text-[11px] font-mono text-warning flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {isAuthenticated
                  ? 'You have unsaved project changes. Browser storage is temporary until saved to workspace.'
                  : 'Demo Sandbox changes live in temporary browser memory only.'}
              </span>
            </div>
          )}

          <Button
            type="button"
            size="sm"
            onClick={() => void onSaveProjectSnapshot()}
            className="w-full gap-1.5 text-xs"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Save Current Studio Project</span>
          </Button>

          {savedProjects.length === 0 ? (
            <div className="p-4 rounded-xl border border-dashed border-border text-center text-[11px] font-mono text-muted">
              No saved creative projects in this workspace yet.
            </div>
          ) : (
            <div className="space-y-2">
              {savedProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="p-2.5 rounded-xl border border-border bg-surface-elevated/50 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-foreground truncate">
                      {proj.title}
                    </div>
                    <div className="text-[10px] font-mono text-muted">
                      {proj.mode} • {new Date(proj.updatedAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onLoadProject(proj)}
                      className="text-[11px] h-7 px-2"
                    >
                      Load
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => void onDeleteProject(proj.id)}
                      className="text-danger h-7 px-1.5"
                      aria-label={`Delete ${proj.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
