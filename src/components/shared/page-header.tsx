'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguageStore } from '@/lib/language-store';
import { useHermesEnabled } from '@/components/hermes/hermes-context';
import { useHermesOwlStore } from '@/lib/hermes-owl-store';
import {
  ChevronRight,
  Home,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ── PageHeader — quiet ledger header (Design System 2.0 §4, P2) ───────
// Replaces the former teal gradient banner. One H1 per view, muted
// description, actions right. API unchanged (title/description/action/
// breadcrumbs) so all call sites keep working.
// The Hermes owl right-padding behavior is functional and preserved.

// ── Types ──────────────────────────────────────────────────────────────

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  breadcrumbs?: BreadcrumbItem[];
}

// ── Component ──────────────────────────────────────────────────────────

export function PageHeader({
  title,
  description,
  action,
  breadcrumbs,
}: PageHeaderProps) {
  const { language } = useLanguageStore();
  const hermesEnabled = useHermesEnabled();
  // Runtime owl visibility — when the owl has slid off-screen (auto-hidden),
  // collapse the reserved right padding so the action buttons move to the
  // natural edge instead of hovering in empty space. When the owl is
  // summoned back, the padding re-expands to leave room for it.
  const fabHidden = useHermesOwlStore((s) => s.fabHidden);
  const owlVisible = hermesEnabled && !fabHidden;

  return (
    <div className="animate-fade-in">
      {/* Mobile: compact header */}
      <div className="flex items-center justify-between gap-3 border-b border-border px-1 pb-3 pt-2 lg:hidden">
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-semibold tracking-tight text-foreground">
            {title}
          </h1>
          {description && (
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {action && (
          <div className="flex shrink-0 items-center gap-2">
            {action}
          </div>
        )}
      </div>

      {/* Desktop: quiet ledger header */}
      <div
        className={cn(
          "hidden border-b border-border pb-4 transition-[padding] duration-500 ease-in-out lg:block",
          // Reserve right padding for the Hermes owl when it's visible;
          // collapse to the normal edge when the owl is hidden/off-screen so
          // the action buttons don't hover in empty space.
          owlVisible ? "lg:pr-52" : "lg:pr-1"
        )}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          {/* Left: Breadcrumbs + Title + Description */}
          <div className="min-w-0 flex-1">
            {/* Breadcrumb trail */}
            {breadcrumbs && breadcrumbs.length > 0 && (
              <nav aria-label="Breadcrumb" className="mb-1.5">
                <ol className="flex flex-wrap items-center gap-1 text-[13px]">
                  {/* Home / root crumb */}
                  <li className="flex items-center gap-1">
                    <Link
                      href="/login"
                      className="inline-flex items-center gap-1 text-muted-foreground transition-colors duration-150 hover:text-foreground"
                    >
                      <Home className="h-3.5 w-3.5" />
                      <span className="sr-only">
                        {language === 'da' ? 'Hjem' : 'Home'}
                      </span>
                    </Link>
                  </li>

                  {breadcrumbs.map((crumb, index) => {
                    const isLast = index === breadcrumbs.length - 1;

                    return (
                      <li key={index} className="flex items-center gap-1">
                        <ChevronRight className="h-3 w-3 shrink-0 text-muted-foreground/60" />
                        {isLast || !crumb.href ? (
                          <span
                            className={cn(
                              'max-w-[240px] truncate',
                              isLast
                                ? 'font-medium text-foreground'
                                : 'text-muted-foreground'
                            )}
                            aria-current={isLast ? 'page' : undefined}
                          >
                            {crumb.label}
                          </span>
                        ) : (
                          <Link
                            href={crumb.href}
                            className="max-w-[240px] truncate text-muted-foreground transition-colors duration-150 hover:text-foreground"
                          >
                            {crumb.label}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </nav>
            )}

            {/* Title */}
            <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {title}
            </h1>

            {/* Description */}
            {description && (
              <p className="mt-1 max-w-2xl text-sm leading-5 text-muted-foreground">
                {description}
              </p>
            )}
          </div>

          {/* Right: Action area — aligned with the title block */}
          {action && (
            <div className="flex shrink-0 items-center gap-2 sm:pb-0.5">
              {action}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export type { BreadcrumbItem, PageHeaderProps };
