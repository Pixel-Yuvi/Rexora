'use client';

import React, { useState } from 'react';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { Check, ChevronsUpDown, Plus, Building2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export const WorkspaceSwitcher: React.FC = () => {
  const { currentWorkspace, workspaces, switchWorkspace, createWorkspace } = useWorkspace();
  const { addToast } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [wsName, setWsName] = useState('');
  const [wsSlug, setWsSlug] = useState('');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [wsTimezone, setWsTimezone] = useState('Asia/Kolkata');

  const handleOpenCreate = () => {
    setWsName('');
    setWsSlug('');
    setSlugManuallyEdited(false);
    setWsTimezone('Asia/Kolkata');
    setCreateOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = wsName.trim();
    if (!cleanName) return;
    const cleanSlug =
      (wsSlug.trim() || cleanName)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || `workspace-${Date.now()}`;

    try {
      await createWorkspace({ name: cleanName, slug: cleanSlug, timezone: wsTimezone });
      setCreateOpen(false);
      addToast({
        type: 'success',
        title: 'Workspace Created',
        message: `Switched active cockpit to "${cleanName}" (${cleanSlug}).`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Workspace Creation Failed',
        message: err instanceof Error ? err.message : 'Unable to create workspace.',
      });
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg border border-border/80 bg-surface/60 hover:bg-surface-elevated hover:border-primary/40 transition-colors focus:outline-none focus:ring-1 focus:ring-primary text-left">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10 border border-primary/20 text-primary font-bold text-xs">
            {currentWorkspace.logoUrl ? (
              <img src={currentWorkspace.logoUrl} alt="" className="h-4 w-4" />
            ) : (
              <Building2 className="h-4 w-4" />
            )}
          </div>
          <div className="flex flex-col min-w-0 pr-1">
            <span className="text-xs font-semibold text-foreground truncate max-w-[130px]">
              {currentWorkspace.name}
            </span>
            <span className="text-[10px] text-muted font-mono capitalize">
              {currentWorkspace.role}
            </span>
          </div>
          <ChevronsUpDown className="h-3.5 w-3.5 text-muted shrink-0 ml-auto" />
        </DropdownMenuTrigger>

        <DropdownMenuContent align="start" className="w-64">
          <DropdownMenuLabel className="flex items-center justify-between">
            <span>Workspaces</span>
            <span className="text-[10px] text-muted font-mono font-normal">⌘W</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />

          {workspaces.map((ws) => {
            const isActive = ws.slug === currentWorkspace.slug;
            return (
              <DropdownMenuItem
                key={ws.id}
                onClick={() => switchWorkspace(ws.slug)}
                className="flex items-center justify-between py-2 cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-surface border border-border text-xs font-bold text-foreground">
                    {ws.name.slice(0, 1)}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-medium text-foreground truncate">{ws.name}</span>
                    <span className="text-[10px] text-muted font-mono capitalize">{ws.role}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {ws.pendingApprovalsCount && ws.pendingApprovalsCount > 0 ? (
                    <Badge variant="warning" className="h-4 px-1 text-[9px]">
                      {ws.pendingApprovalsCount}
                    </Badge>
                  ) : null}
                  {isActive && <Check className="h-4 w-4 text-primary ml-1" />}
                </div>
              </DropdownMenuItem>
            );
          })}

          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={handleOpenCreate}
            className="text-primary hover:text-primary-strong cursor-pointer"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create New Workspace
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Studio Workspace"
        description="Spin up an isolated workspace namespace for a client brand or team."
        size="sm"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div>
            <label htmlFor="new-ws-name" className="text-xs font-medium text-muted block mb-1.5">
              Workspace Name
            </label>
            <Input
              id="new-ws-name"
              value={wsName}
              onChange={(e) => {
                const next = e.target.value;
                setWsName(next);
                if (!slugManuallyEdited) {
                  setWsSlug(
                    next
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/^-+|-+$/g, ''),
                  );
                }
              }}
              placeholder="Peak Outdoor Labs"
              required
            />
          </div>
          <div>
            <label htmlFor="new-ws-slug" className="text-xs font-medium text-muted block mb-1.5">
              URL Slug
            </label>
            <Input
              id="new-ws-slug"
              value={wsSlug}
              onChange={(e) => {
                setSlugManuallyEdited(true);
                setWsSlug(e.target.value);
              }}
              placeholder="peak-outdoor-labs"
              className="font-mono"
            />
          </div>
          <div>
            <label htmlFor="new-ws-tz" className="text-xs font-medium text-muted block mb-1.5">
              Default Timezone
            </label>
            <select
              id="new-ws-tz"
              value={wsTimezone}
              onChange={(e) => setWsTimezone(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-border bg-surface text-base md:text-xs font-mono text-foreground focus:outline-hidden"
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="America/New_York">America/New_York (EST)</option>
              <option value="Europe/London">Europe/London (GMT)</option>
              <option value="UTC">UTC</option>
            </select>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-border">
            <Button type="button" variant="outline" size="sm" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Create Workspace
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
};
