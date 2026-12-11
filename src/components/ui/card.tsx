'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { AnimeCounter, RadialProgressRing, SparklineSvg } from '@/lib/motion';

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'rounded-xl border border-border glass-3d text-foreground card-3d-lift',
        className,
      )}
      {...props}
    />
  ),
);
Card.displayName = 'Card';

export const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('flex flex-col space-y-1.5 p-5', className)} {...props} />
  ),
);
CardHeader.displayName = 'CardHeader';

export const CardTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn('font-heading text-base font-semibold leading-none tracking-tight', className)}
    {...props}
  />
));
CardTitle.displayName = 'CardTitle';

export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn('text-xs text-muted font-medium', className)} {...props} />
));
CardDescription.displayName = 'CardDescription';

export const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('p-5 pt-0', className)} {...props} />
  ),
);
CardContent.displayName = 'CardContent';

export const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('flex items-center p-5 pt-0', className)} {...props} />
  ),
);
CardFooter.displayName = 'CardFooter';

export interface StatisticCardProps {
  title: string;
  value: string | number;
  changePercent?: number;
  isPositive?: boolean;
  timeframe?: string;
  icon?: React.ReactNode;
  sparklineData?: number[];
  progressPercent?: number;
  progressLabel?: string;
  accentColor?: string;
  className?: string;
}

export const StatisticCard: React.FC<StatisticCardProps> = ({
  title,
  value,
  changePercent,
  isPositive = true,
  timeframe = 'vs last 30 days',
  icon,
  sparklineData,
  progressPercent,
  progressLabel,
  accentColor = 'var(--color-primary)',
  className,
}) => {
  return (
    <Card className={cn('relative overflow-hidden group hover:border-primary/40', className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xs font-medium text-muted font-sans truncate">{title}</CardTitle>
        {icon && (
          <div className="text-muted group-hover:text-primary transition-colors shrink-0">
            {icon}
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xl xl:text-lg 2xl:text-xl font-bold font-mono tracking-tight text-foreground truncate">
              <AnimeCounter value={value} />
            </div>
            {changePercent !== undefined ? (
              <div className="flex items-center gap-1.5 mt-1 text-xs">
                <span
                  className={cn(
                    'inline-flex items-center gap-0.5 font-medium tabular-nums',
                    isPositive ? 'text-success' : 'text-danger',
                  )}
                >
                  {isPositive ? (
                    <TrendingUp className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <TrendingDown className="h-3.5 w-3.5 shrink-0" />
                  )}
                  {Math.abs(changePercent)}%
                </span>
                <span className="text-muted/80 truncate">{timeframe}</span>
              </div>
            ) : (
              timeframe && (
                <div className="text-[11px] font-mono text-muted mt-1 truncate">{timeframe}</div>
              )
            )}
          </div>

          {progressPercent !== undefined && (
            <RadialProgressRing
              percent={progressPercent}
              label={progressLabel}
              size={50}
              strokeWidth={4.5}
              color={accentColor}
            />
          )}
        </div>

        {sparklineData && sparklineData.length >= 2 && (
          <SparklineSvg data={sparklineData} color={accentColor} height={28} />
        )}
      </CardContent>
    </Card>
  );
};
