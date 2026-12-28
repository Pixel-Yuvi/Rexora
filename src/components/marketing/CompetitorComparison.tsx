import React from 'react';
import { Check, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

type CellState = 'yes' | 'partial' | 'no' | string;

interface Row {
  feature: string;
  rexora: CellState;
  sprout: CellState;
  hootsuite: CellState;
  buffer: CellState;
  later: CellState;
  metricool: CellState;
}

const ROWS: Row[] = [
  {
    feature: 'Entry pricing (public list, Dec 2026)',
    rexora: '$0 Sandbox / Self-host',
    sprout: '$99+/seat/mo',
    hootsuite: '$99+/user/mo',
    buffer: '$5–$6/ch/mo',
    later: '$18.75–$25+/mo',
    metricool: '$20–$25+/mo',
  },
  {
    feature: 'Multi-workspace RBAC & approvals',
    rexora: 'yes',
    sprout: 'yes',
    hootsuite: 'yes',
    buffer: 'partial',
    later: 'partial',
    metricool: 'partial',
  },
  {
    feature: 'Built-in browser video clipper & captions',
    rexora: 'yes',
    sprout: 'no',
    hootsuite: 'no',
    buffer: 'no',
    later: 'no',
    metricool: 'no',
  },
  {
    feature: 'Built-in Voice Studio waveform + WAV export',
    rexora: 'yes',
    sprout: 'no',
    hootsuite: 'no',
    buffer: 'no',
    later: 'no',
    metricool: 'no',
  },
  {
    feature: '3×3 visual grid preview & best-time heatmap',
    rexora: 'yes',
    sprout: 'yes',
    hootsuite: 'partial',
    buffer: 'partial',
    later: 'yes',
    metricool: 'yes',
  },
  {
    feature: 'Content remixer & thread splitter',
    rexora: 'yes',
    sprout: 'partial',
    hootsuite: 'yes',
    buffer: 'yes',
    later: 'partial',
    metricool: 'partial',
  },
  {
    feature: 'Bulk RFC-4180 CSV scheduling',
    rexora: 'yes',
    sprout: 'yes',
    hootsuite: 'yes',
    buffer: 'no',
    later: 'no',
    metricool: 'yes',
  },
  {
    feature: 'Self-hostable PostgreSQL RLS option',
    rexora: 'yes',
    sprout: 'no',
    hootsuite: 'no',
    buffer: 'no',
    later: 'no',
    metricool: 'no',
  },
];

function renderCell(val: CellState, highlight = false) {
  if (val === 'yes') {
    return (
      <span
        className={cn(
          'mx-auto inline-flex h-6 w-6 items-center justify-center rounded-full',
          highlight
            ? 'bg-primary/15 text-primary'
            : 'bg-surface-elevated text-muted',
        )}
        aria-label="Included"
      >
        <Check className="h-3.5 w-3.5" />
      </span>
    );
  }
  if (val === 'partial') {
    return <span className="text-xs font-medium text-muted">Partial</span>;
  }
  if (val === 'no') {
    return <Minus className="mx-auto h-4 w-4 text-disabled" aria-label="Not included" />;
  }
  return (
    <span className={cn('text-xs font-medium', highlight ? 'text-primary' : 'text-foreground/85')}>
      {val}
    </span>
  );
}

export const CompetitorComparison: React.FC = () => {
  return (
    <div className="overflow-hidden border-y border-border bg-surface/50">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-3 py-8 sm:flex-row sm:items-end">
          <h2 className="font-heading text-[clamp(1.75rem,3vw,2.45rem)] font-normal tracking-[-0.025em] text-foreground">
            How Rexora compares across core workflows
          </h2>
          <p className="max-w-sm text-xs leading-relaxed text-muted">
            Competitor prices reflect publicly listed entry tiers reviewed Dec 2026. Live social API
            publishing requires your own platform OAuth credentials.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl overflow-x-auto px-5 pb-4 sm:px-8">
        <table className="w-full min-w-[780px] border-t border-border text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs font-medium text-muted">
              <th className="py-4 pr-6">Capability</th>
              <th className="border-x border-border/70 bg-primary/[0.06] px-4 py-4 text-center font-medium text-primary">
                Rexora
              </th>
              <th className="px-3 py-4 text-center">Sprout Social</th>
              <th className="px-3 py-4 text-center">Hootsuite</th>
              <th className="px-3 py-4 text-center">Buffer</th>
              <th className="px-3 py-4 text-center">Later</th>
              <th className="px-4 py-4 text-center">Metricool</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {ROWS.map((row) => (
              <tr key={row.feature} className="transition-colors hover:bg-surface-elevated/60">
                <td className="py-3.5 pr-6 text-xs font-medium text-foreground sm:text-sm">
                  {row.feature}
                </td>
                <td className="border-x border-border/70 bg-primary/[0.04] px-4 py-3.5 text-center">
                  {renderCell(row.rexora, true)}
                </td>
                <td className="px-3 py-3.5 text-center">{renderCell(row.sprout)}</td>
                <td className="px-3 py-3.5 text-center">{renderCell(row.hootsuite)}</td>
                <td className="px-3 py-3.5 text-center">{renderCell(row.buffer)}</td>
                <td className="px-3 py-3.5 text-center">{renderCell(row.later)}</td>
                <td className="px-4 py-3.5 text-center">{renderCell(row.metricool)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
