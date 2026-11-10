import React, { useState } from 'react';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { useDemoStore } from '@/store/demo-store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import {
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  Clock,
  Globe,
  Upload,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { currentWorkspace } = useWorkspace();
  const { updateWorkspaceSettings, resetDemoData } = useDemoStore();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState<'general' | 'branding' | 'publishing' | 'danger'>('general');
  const [workspaceName, setWorkspaceName] = useState(currentWorkspace.name);
  const [workspaceSlug, setWorkspaceSlug] = useState(currentWorkspace.slug);
  const [timezone, setTimezone] = useState(currentWorkspace.timezone || 'Asia/Kolkata');
  const [requireApproval, setRequireApproval] = useState(true);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const handleSaveGeneral = () => {
    updateWorkspaceSettings(currentWorkspace.slug, {
      name: workspaceName,
      slug: workspaceSlug,
      timezone,
    });
    addToast({
      type: 'success',
      title: 'Settings Saved',
      message: `Workspace preferences updated. Active timezone is ${timezone}.`,
    });
  };

  const handleResetConfirm = () => {
    resetDemoData();
    setResetModalOpen(false);
    addToast({
      type: 'info',
      title: 'Demo State Reset',
      message: 'Restored original demo state and mock fixtures cleanly.',
    });
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
            Workspace Governance & Settings
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Configure {currentWorkspace.name} ({currentWorkspace.slug}) settings and policies
          </p>
        </div>

        <Button size="sm" onClick={handleSaveGeneral} className="gap-1.5 shadow-sm">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Save Changes
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-1">
        {[
          { id: 'general' as const, label: 'General Configuration' },
          { id: 'branding' as const, label: 'Brand Identity' },
          { id: 'publishing' as const, label: 'Publishing Policies' },
          { id: 'danger' as const, label: 'Danger Zone & Reset' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-2 rounded-xl text-xs font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-primary/10 border border-primary text-primary font-semibold shadow-xs'
                : 'bg-surface border border-transparent text-muted hover:text-foreground'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 1. General Tab */}
      {activeTab === 'general' && (
        <div className="space-y-4 max-w-2xl">
          <Card className="border-border bg-surface">
            <CardHeader className="pb-3 border-b border-border/60">
              <CardTitle className="text-sm font-semibold">Workspace Profile</CardTitle>
              <CardDescription>Core identity and public URL path</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div>
                <label className="text-xs font-medium text-muted block mb-1">Workspace Display Name</label>
                <Input
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-muted block mb-1">URL Workspace Slug</label>
                <div className="flex items-center gap-1">
                  <span className="text-xs font-mono text-muted">app.rexora.io/app/</span>
                  <Input
                    value={workspaceSlug}
                    onChange={(e) => setWorkspaceSlug(e.target.value)}
                    className="text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-muted block mb-1 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-primary" />
                  <span>Default Publishing Timezone</span>
                </label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-surface-elevated text-xs font-mono text-foreground focus:outline-hidden"
                >
                  <option value="Asia/Kolkata">Asia/Kolkata (IST +05:30) — Default</option>
                  <option value="America/Chicago">America/Chicago (CST -06:00)</option>
                  <option value="America/New_York">America/New_York (EST -05:00)</option>
                  <option value="America/Denver">America/Denver (MST -07:00)</option>
                  <option value="America/Los_Angeles">America/Los_Angeles (PST -08:00)</option>
                  <option value="Europe/London">Europe/London (GMT +00:00)</option>
                  <option value="Europe/Berlin">Europe/Berlin (CET +01:00)</option>
                  <option value="Asia/Tokyo">Asia/Tokyo (JST +09:00)</option>
                  <option value="UTC">UTC (Universal Coordinated Time)</option>
                </select>
                <p className="text-[10px] text-muted font-mono mt-1">
                  All scheduled queue times and calendar slots interpret dates in this timezone.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 2. Branding Tab */}
      {activeTab === 'branding' && (
        <div className="space-y-4 max-w-2xl">
          <Card className="border-border bg-surface">
            <CardHeader className="pb-3 border-b border-border/60">
              <CardTitle className="text-sm font-semibold">Workspace Brand Mark</CardTitle>
              <CardDescription>Logo shown in sidebar, top header, and exported PDF reports</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-surface-elevated border border-border flex items-center justify-center p-2">
                  <img
                    src="/assets/branding/rexora-mark.svg"
                    alt="Rexora Universal Bull"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-foreground">Rexora Universal Bull Icon</h4>
                  <p className="text-[11px] text-muted">Scalable SVG vector icon configured</p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      addToast({
                        type: 'info',
                        title: 'Simulated File Picker',
                        message: 'Custom logo uploader is ready.',
                      });
                    }}
                    className="mt-2 text-xs gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" /> Replace Logo
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 3. Publishing Policies Tab */}
      {activeTab === 'publishing' && (
        <div className="space-y-4 max-w-2xl">
          <Card className="border-border bg-surface">
            <CardHeader className="pb-3 border-b border-border/60">
              <CardTitle className="text-sm font-semibold">Editorial Sign-Off Safeguards</CardTitle>
              <CardDescription>Rules preventing unauthorized dispatches to high-follower channels</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="flex items-start justify-between gap-4 p-3 rounded-xl border border-border bg-surface-elevated">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-primary" />
                    <span>Enforce Multi-Person Approval Policy</span>
                  </span>
                  <p className="text-[11px] text-muted leading-relaxed">
                    Require at least one Owner or Admin review before posts can dispatch to accounts with over 50,000 followers.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={requireApproval}
                  onChange={(e) => setRequireApproval(e.target.checked)}
                  className="mt-1 rounded border-border"
                />
              </div>

              <div className="p-3 rounded-xl border border-border bg-surface-elevated space-y-2">
                <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-primary" />
                  <span>Default Daily Dispatch Window</span>
                </span>
                <p className="text-[11px] text-muted">
                  When auto-scheduling posts, Rexora targets the peak audience window between 18:00 and 19:30 {timezone}.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 4. Danger Zone & Reset */}
      {activeTab === 'danger' && (
        <div className="space-y-4 max-w-2xl">
          <Card className="border-danger/40 bg-surface">
            <CardHeader className="pb-3 border-b border-danger/20">
              <CardTitle className="text-sm font-semibold text-danger flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                <span>Demo State Management & Factory Reset</span>
              </CardTitle>
              <CardDescription>
                Reset all modified posts, team members, and telemetry back to original mock fixtures
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <p className="text-xs text-muted leading-relaxed">
                If you created test posts, modified team permissions, or altered mock data during visual QA, you can
                restore the clean initial demonstration fixtures at any time.
              </p>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setResetModalOpen(true)}
                className="border-danger/40 text-danger hover:bg-danger/10 gap-1.5 text-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Demo Data to Initial State
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      <Modal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Confirm Demo State Reset"
        size="sm"
        footer={
          <div className="flex items-center justify-between w-full">
            <Button variant="outline" size="sm" onClick={() => setResetModalOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleResetConfirm}
              className="text-danger border-danger/40 hover:bg-danger/10 gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Confirm Reset
            </Button>
          </div>
        }
      >
        <p className="text-xs text-muted leading-relaxed">
          This will purge local changes in your browser storage and reload original 50+ posts, 6 team members, and 90-day
          telemetry fixtures. Proceed?
        </p>
      </Modal>
    </div>
  );
};
