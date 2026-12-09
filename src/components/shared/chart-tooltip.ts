// ─── Chart tooltip convention (Design System 2.0 §5) ────────────────
// Theme-aware Recharts tooltip styles: surface-raised background, hairline
// border, muted label. Spread as `contentStyle` / `labelStyle` / `itemStyle`.
// Values use the popover tokens so tooltips re-resolve per theme.

export const CHART_TOOLTIP_CONTENT_STYLE: React.CSSProperties = {
  backgroundColor: 'hsl(var(--popover))',
  border: '1px solid hsl(var(--border))',
  borderRadius: '8px',
  color: 'hsl(var(--popover-foreground))',
  fontSize: '12px',
  boxShadow: '0 8px 24px -8px rgb(0 0 0 / 0.25)',
};

export const CHART_TOOLTIP_LABEL_STYLE: React.CSSProperties = {
  color: 'hsl(var(--muted-foreground))',
  fontWeight: 600,
  marginBottom: '2px',
};

export const CHART_TOOLTIP_ITEM_STYLE: React.CSSProperties = {
  color: 'hsl(var(--popover-foreground))',
};
