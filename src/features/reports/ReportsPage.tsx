import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, FileText, Plus } from 'lucide-react';
import { useToast } from '@/components/ui/toast';

export const ReportsPage: React.FC = () => {
  const { addToast } = useToast();

  const handleDownload = (name: string) => {
    addToast({
      type: 'success',
      title: 'Report Download Ready',
      message: `Downloading ${name} (Branded PDF)`,
    });
  };

  const reports = [
    { title: 'October 2026 Executive Summary', date: 'Generated Nov 01, 2026', size: '3.4 MB', type: 'PDF' },
    { title: 'Q3 Multi-Channel Audience Growth', date: 'Generated Oct 01, 2026', size: '5.1 MB', type: 'PDF' },
    { title: 'Raw Engagement Metrics Dataset', date: 'Generated Oct 15, 2026', size: '1.2 MB', type: 'CSV' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
            Reports & Exports
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Client-ready branded PDF summaries and raw CSV datasets
          </p>
        </div>
        <Button size="sm" className="gap-1.5 shadow-sm">
          <Plus className="h-3.5 w-3.5" />
          Generate Report
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reports.map((r, i) => (
          <Card key={i} className="flex flex-col justify-between">
            <CardHeader>
              <div className="flex items-center gap-2 text-primary">
                <FileText className="h-5 w-5" />
                <span className="text-[10px] font-mono font-bold uppercase">{r.type} Report</span>
              </div>
              <CardTitle className="text-base mt-2">{r.title}</CardTitle>
              <CardDescription className="text-xs font-mono">{r.date}</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex items-center justify-between border-t border-border pt-4">
                <span className="text-xs font-mono text-muted">{r.size}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDownload(r.title)}
                  className="gap-1.5 text-xs"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
