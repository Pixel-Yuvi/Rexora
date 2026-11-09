import React from 'react';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown';
import { Check, ChevronsUpDown, Plus, Building2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export const WorkspaceSwitcher: React.FC = () => {
  const { currentWorkspace, workspaces, switchWorkspace } = useWorkspace();

  return (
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
          onClick={() => alert('New Workspace wizard opens in Stage 06')}
          className="text-primary hover:text-primary-strong cursor-pointer"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create New Workspace
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
