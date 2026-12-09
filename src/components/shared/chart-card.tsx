'use client';

// ─── ChartCard — consistent chart container (Design System 2.0 §5) ──
// Every chart lives in one of these: quiet card, title + description,
// optional legend/actions slot, built-in skeleton state. The chart itself
// stays Recharts (engine unchanged) — only the container is standardized.

import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

export interface ChartCardProps {
  title: string;
  description?: string;
  /** Legend chips, range selectors, export buttons — right side of header. */
  actions?: React.ReactNode;
  /** Show skeleton instead of children while data loads. */
  loading?: boolean;
  /** Fixed content height; charts fill it. Default 260px. */
  height?: number;
  className?: string;
  children: React.ReactNode;
}

export function ChartCard({
  title,
  description,
  actions,
  loading = false,
  height = 260,
  className,
  children,
}: ChartCardProps) {
  return (
    <section className={cn('chart-container p-4 sm:p-5', className)} aria-busy={loading}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold leading-5 text-foreground">{title}</h3>
          {description && (
            <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
          )}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>

      {loading ? (
        <Skeleton style={{ height }} className="w-full" />
      ) : (
        <div style={{ height }} className="w-full">
          {children}
        </div>
      )}
    </section>
  );
}
