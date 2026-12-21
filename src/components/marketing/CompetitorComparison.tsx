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
    rexora: '$0 Sandbox / $39 Team',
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
            ? 'bg-[#34d399]/20 text-[#6ee7b7]'
            : 'bg-white/[0.06] text-[#d4af6e]',
        )}
        aria-label="Included"
      >
        <Check className="h-3.5 w-3.5" />
      </span>
    );
  }
  if (val === 'partial') {
    return <span className="font-mono text-[10px] uppercase tracking-wider text-[#b6afa0]">Partial</span>;
  }
  if (val === 'no') {
    return <Minus className="mx-auto h-4 w-4 text-white/20" aria-label="Not included" />;
  }
  return (
    <span className={cn('text-xs font-medium', highlight ? 'text-[#f5e6c4]' : 'text-[#cfc8b8]')}>
      {val}
    </span>
  );
}

export const CompetitorComparison: React.FC = () => {
  return (
    <div className="overflow-hidden rounded-[28px] border border-[#d4af6e]/22 bg-[#0a0b0e]/92 shadow-[0_24px_80px_-28px_rgba(0,0,0,0.88)]">
      <div className="flex flex-col justify-between gap-3 border-b border-white/[0.08] px-6 py-6 sm:flex-row sm:items-end sm:px-8">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#e7cfa0]">
            Market Benchmark
          </p>
          <h2 className="mt-2 font-heading text-2xl font-bold tracking-[-0.02em] text-[#f5f2ea] sm:text-3xl">
            How Rexora stacks up against the top 5
          </h2>
        </div>
        <p className="max-w-sm text-xs leading-relaxed text-[#9e978a]">
          Competitor prices reflect publicly listed entry tiers reviewed Dec 2026. Live social API
          publishing requires your own platform OAuth credentials.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead>
            <tr className="border-b border-white/[0.07] font-mono text-[10px] uppercase tracking-[0.16em] text-[#9e978a]">
              <th className="px-6 py-4 sm:px-8">Capability</th>
              <th className="border-x border-[#d4af6e]/25 bg-[#d4af6e]/[0.08] px-4 py-4 text-center text-[#f5e6c4]">
                Rexora
              </th>
              <th className="px-3 py-4 text-center">Sprout Social</th>
              <th className="px-3 py-4 text-center">Hootsuite</th>
              <th className="px-3 py-4 text-center">Buffer</th>
              <th className="px-3 py-4 text-center">Later</th>
              <th className="px-4 py-4 text-center">Metricool</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {ROWS.map((row) => (
              <tr key={row.feature} className="transition-colors hover:bg-white/[0.02]">
                <td className="px-6 py-3.5 text-xs font-medium text-[#e0d8c8] sm:px-8 sm:text-sm">
                  {row.feature}
                </td>
                <td className="border-x border-[#d4af6e]/20 bg-[#d4af6e]/[0.05] px-4 py-3.5 text-center">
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
