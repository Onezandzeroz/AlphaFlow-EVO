'use client';

// ─── EmptyState — one invitation-to-act pattern (Design System 2.0 §4) ──
// Wraps the existing `.empty-state-icon` CSS. Per frontend-design: an empty
// screen is an invitation to act — title states what's missing, the action
// button starts it. Keep copy plain and verb-first (P7: one vocabulary).

import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface EmptyStateProps {
  icon: LucideIcon;
  /** Translated title — states what is missing ("Ingen fakturaer endnu"). */
  title: string;
  /** Translated one-liner that helps the user act. Optional. */
  description?: string;
  /** Primary action button (translated label from caller). Optional. */
  action?: React.ReactNode;
  size?: 'sm' | 'md';
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  size = 'md',
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center',
        size === 'md' ? 'py-12 px-6' : 'py-6 px-4',
        className,
      )}
    >
      <div
        className={cn(
          'empty-state-icon flex items-center justify-center rounded-full',
          size === 'md' ? 'h-14 w-14' : 'h-10 w-10',
        )}
      >
        <Icon className={size === 'md' ? 'h-6 w-6 text-muted-foreground' : 'h-4.5 w-4.5 text-muted-foreground'} aria-hidden />
      </div>
      <p className={cn('mt-3 font-medium text-foreground', size === 'md' ? 'text-sm' : 'text-[13px]')}>
        {title}
      </p>
      {description && (
        <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
