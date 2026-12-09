import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { UIGallery } from './ui-gallery';

export const metadata: Metadata = {
  title: 'UI Lab — komponentgalleri',
  robots: { index: false, follow: false },
};

// Dev-only component gallery (UI-MODERNIZATION-PLAN.md Phase 2d).
// Excluded from production builds; also excluded from the SPA rewrite
// in next.config.ts.
export default function UiLabPage() {
  if (process.env.NODE_ENV !== 'development') notFound();
  return <UIGallery />;
}
