'use client';

// ─── StatusPill — one status system everywhere (Design System 2.0 §3.3/P4) ──
// Wraps the existing `.status-badge .status-*` CSS (globals legacy layer) so
// adoption is visually a no-op until the token migration lands. Label text is
// translated by the caller (i18n keys stay stable — guardrail G3).

import { cn } from '@/lib/utils';

export type StatusTone =
  | 'draft'      // gray — kladder
  | 'pending'    // amber — afventer
  | 'success'    // green — bogført/aktiv
  | 'paid'       // emerald — betalt (invoice-specific)
  | 'warning'    // amber — pauset
  | 'danger'     // red — fejl/destruktiv tilstand
  | 'overdue'    // rose — forfalden
  | 'info';      // cyan — neutral info

const toneClasses: Record<StatusTone, string> = {
  draft: 'status-draft',
  pending: 'status-pending',
  success: 'status-success',
  paid: 'status-paid',
  warning: 'status-warning',
  danger: 'status-danger',
  overdue: 'status-overdue',
  info: 'status-info',
};

export interface StatusPillProps {
  tone: StatusTone;
  /** Translated label — caller owns i18n (da/en). */
  label: string;
  className?: string;
}

export function StatusPill({ tone, label, className }: StatusPillProps) {
  return (
    <span className={cn('status-badge', toneClasses[tone], className)}>
      {label}
    </span>
  );
}
