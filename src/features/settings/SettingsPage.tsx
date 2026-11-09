import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { useToast } from '@/components/ui/toast';
import { Building2, Globe, CreditCard } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { currentWorkspace } = useWorkspace();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<'general' | 'branding' | 'billing'>('general');
  const [workspaceName, setWorkspaceName] = useState(currentWorkspace.name);
  const [timezone, setTimezone] = useState(currentWorkspace.timezone);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    addToast({
      type: 'success',
      title: 'Settings Saved',
      message: 'Workspace configuration updated successfully.',
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
          Workspace Settings
        </h1>
        <p className="text-xs text-muted font-mono mt-0.5">
          Configure branding, operational timezones, and approval policies for {currentWorkspace.name}
        </p>
      </div>

      <div className="flex border-b border-border gap-6 text-sm font-medium">
        {[
          { id: 'general', label: 'General & Timezone', icon: Globe },
          { id: 'branding', label: 'Branding & Identity', icon: Building2 },
          { id: 'billing', label: 'Subscription & Quotas', icon: CreditCard },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 pb-3 border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-primary text-primary font-semibold'
                  : 'border-transparent text-muted hover:text-foreground'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'general' && (
        <form onSubmit={handleSave} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Workspace Identity</CardTitle>
              <CardDescription>Legal name and unique URL slug</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Workspace Name</label>
                <Input
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Workspace URL Slug</label>
                <Input value={currentWorkspace.slug} disabled className="font-mono text-xs" />
                <p className="text-[11px] text-muted font-mono">
                  app.rexora.com/app/{currentWorkspace.slug}
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Operating Timezone</label>
                <Input
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="font-mono text-xs"
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-3">
            <Button variant="outline" type="button">
              Discard Changes
            </Button>
            <Button type="submit">Save Settings</Button>
          </div>
        </form>
      )}

      {activeTab === 'branding' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Brand Customization</CardTitle>
            <CardDescription>Custom logos and brand assets used in client reports</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-xl border border-border bg-surface-elevated flex items-center justify-center">
                <Building2 className="h-8 w-8 text-primary" />
              </div>
              <div>
                <Button size="sm" variant="outline">
                  Upload Custom Logo
                </Button>
                <p className="text-[11px] text-muted mt-1">Recommended: 512x512px PNG or SVG</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'billing' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Subscription Plan</CardTitle>
            <CardDescription>Current tier: Agency Pro (15 seats • Unlimited Channels)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-muted">
              Next billing cycle: December 01, 2026. Payment method: Visa ending in 4242.
            </p>
            <Button variant="outline" size="sm">
              Manage Stripe Billing
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
