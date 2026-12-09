'use client';

// ─── DataTable conventions (Design System 2.0 §4/P1) ──────────────
// The app's tables are hand-built per screen (23 `ui/table` usages, each with
// bespoke columns) — a monolithic generic table would fight every call site.
// Instead this module exports the *conventions* as composable primitives:
//
//   <DataTable>                  consistent container (card, overflow, sticky)
//   <DataTableTh numeric?>       header cell (sentence case, muted, right-aligns numerics)
//   <DataTableTd numeric?>       body cell (right-aligns numerics, tabular)
//   <DataTableEmpty colSpan>     single-row empty state
//
// Amounts inside numeric cells use <Amount> so formatting/alignment stay tied.

import { cn } from '@/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';

export interface DataTableProps {
  children: React.ReactNode;
  /** Stick the header row inside scrollable containers. */
  stickyHeader?: boolean;
  /** Compact row density (power users, dense ledgers). Default false. */
  compact?: boolean;
  className?: string;
}

export function DataTable({ children, stickyHeader = false, compact = false, className }: DataTableProps) {
  return (
    <div
      className={cn(
        'overflow-x-auto rounded-lg border border-border',
        stickyHeader && 'max-h-[70vh] overflow-y-auto',
        className,
      )}
      data-table-compact={compact || undefined}
    >
      <Table className={stickyHeader ? '[&_thead]:sticky [&_thead]:top-0 [&_thead]:z-10 [&_thead]:bg-surface-sunken' : undefined}>
        {children}
      </Table>
    </div>
  );
}

export function DataTableTh({
  numeric = false,
  className,
  children,
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement> & { numeric?: boolean }) {
  return (
    <TableHead
      className={cn(
        'text-xs font-medium text-muted-foreground',
        numeric && 'text-right',
        className,
      )}
      {...props}
    >
      {children}
    </TableHead>
  );
}

export function DataTableTd({
  numeric = false,
  className,
  children,
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement> & { numeric?: boolean }) {
  return (
    <TableCell
      className={cn(
        numeric && 'text-right tabular-nums whitespace-nowrap',
        className,
      )}
      {...props}
    >
      {children}
    </TableCell>
  );
}

export function DataTableEmpty({
  colSpan,
  children,
}: {
  colSpan: number;
  children: React.ReactNode;
}) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell colSpan={colSpan} className="h-32 text-center">
        {children}
      </TableCell>
    </TableRow>
  );
}

export function DataTableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2" aria-busy>
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-10 w-full" />
      ))}
    </div>
  );
}

export { Table, TableBody, TableHeader, TableRow, TableCell, TableHead };
