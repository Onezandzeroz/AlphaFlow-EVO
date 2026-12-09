'use client';

// ─── Amount — da-DK currency display (Design System 2.0 §3.2/P1) ──
// Single money-rendering component: tabular numerals, consistent
// formatting via currency-utils, negative amounts tinted destructive.
// Consume-only toward src/lib (guardrail G1: business logic untouched).

import { formatCurrency } from '@/lib/currency-utils';
import { cn } from '@/lib/utils';

type AmountSize = 'xs' | 'sm' | 'md' | 'lg';

const sizeClasses: Record<AmountSize, string> = {
  xs: 'text-[11px]',
  sm: 'text-[13px]',
  md: 'text-sm',
  lg: 'text-lg font-semibold',
};

export interface AmountProps {
  /** Amount in the account currency (DKK). Accepts number | string | null (Prisma Decimal-as-string). */
  value: number | string | null | undefined;
  /** Visual size — table cells use sm/md, KPI cards lg. Default md. */
  size?: AmountSize;
  /** Omit decimals for dense summaries (e.g. "1.235 kr."). Default false. */
  compact?: boolean;
  /** Color negatives with the destructive token. Default true. */
  coloredNegative?: boolean;
  className?: string;
}

export function Amount({
  value,
  size = 'md',
  compact = false,
  coloredNegative = true,
  className,
}: AmountProps) {
  const num = typeof value === 'number' ? value : Number(value ?? NaN);
  const isNegative = Number.isFinite(num) && num < 0;

  return (
    <span
      className={cn(
        'amount tabular-nums whitespace-nowrap',
        sizeClasses[size],
        coloredNegative && isNegative && 'text-destructive',
        className,
      )}
    >
      {formatCurrency(compact ? Math.round(num || 0) : (value as number))}
    </span>
  );
}
