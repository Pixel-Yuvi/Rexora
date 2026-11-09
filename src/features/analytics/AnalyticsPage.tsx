import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';

export const AnalyticsPage: React.FC = () => {
  const [range, setRange] = useState('30d');

  const growthData = [
    { date: 'Nov 03', youtube: 4200, instagram: 3100, facebook: 1200 },
    { date: 'Nov 04', youtube: 4500, instagram: 3400, facebook: 1300 },
    { date: 'Nov 05', youtube: 5100, instagram: 3900, facebook: 1400 },
    { date: 'Nov 06', youtube: 6200, instagram: 4200, facebook: 1550 },
    { date: 'Nov 07', youtube: 7100, instagram: 4800, facebook: 1700 },
    { date: 'Nov 08', youtube: 8400, instagram: 5600, facebook: 1900 },
    { date: 'Nov 09', youtube: 9600, instagram: 6400, facebook: 2100 },
  ];

  const engagementData = [
    { name: 'Shorts / Reels', rate: 5.8 },
    { name: 'Feed Videos', rate: 4.2 },
    { name: 'Static Carousels', rate: 3.9 },
    { name: 'Stories', rate: 2.7 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
            Cross-Network Telemetry
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Aggregated metrics across YouTube, Instagram, and Facebook
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-lg bg-surface border border-border">
          {['7d', '30d', '90d'].map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1 rounded text-xs font-mono font-medium transition-colors ${
                range === r
                  ? 'bg-primary text-background font-semibold'
                  : 'text-muted hover:text-foreground'
              }`}
            >
              {r.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Follower Growth Area Chart (2 columns) */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Audience Reach Velocity</CardTitle>
            <CardDescription>Daily net reach by platform over selected timeframe</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={growthData}>
                  <defs>
                    <linearGradient id="ytGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#23C7AD" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#23C7AD" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="igGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#55A9DE" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#55A9DE" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#92A8A4" fontSize={11} tickLine={false} />
                  <YAxis stroke="#92A8A4" fontSize={11} tickLine={false} />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: '#101E1F',
                      borderColor: '#1B3231',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="youtube"
                    name="YouTube"
                    stroke="#23C7AD"
                    fillOpacity={1}
                    fill="url(#ytGradient)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="instagram"
                    name="Instagram"
                    stroke="#55A9DE"
                    fillOpacity={1}
                    fill="url(#igGradient)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Engagement by Content Format Bar Chart (1 column) */}
        <Card>
          <CardHeader>
            <CardTitle>Engagement by Format</CardTitle>
            <CardDescription>Average % interaction rate</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={engagementData} layout="vertical">
                  <XAxis type="number" stroke="#92A8A4" fontSize={11} unit="%" />
                  <YAxis dataKey="name" type="category" stroke="#92A8A4" fontSize={11} width={90} />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: '#101E1F',
                      borderColor: '#1B3231',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="rate" fill="#14B88A" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={() => alert('PDF export generated in Stage 06')}>
          Export Analytics PDF Report
        </Button>
      </div>
    </div>
  );
};
