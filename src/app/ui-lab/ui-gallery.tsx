'use client';

// ─── UI Gallery — visual QA for the shared component layer ─────────
// Rendered at /ui-lab (dev only). Every Phase 2 component + token swatch
// in both organic states. Screenshots of this page are the component
// reference for screen passes.

import { Line, LineChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { FileText, Inbox } from 'lucide-react';
import { Amount } from '@/components/shared/amount';
import { StatusPill, type StatusTone } from '@/components/shared/status-pill';
import { StatsCard } from '@/components/shared/stats-card';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { ChartCard } from '@/components/shared/chart-card';
import {
  DataTable,
  DataTableEmpty,
  DataTableTh,
  DataTableTd,
  TableBody,
  TableHeader,
  TableRow,
} from '@/components/shared/data-table';
import { Button } from '@/components/ui/button';

const chartData = [
  { m: 'Jan', v: 42000 }, { m: 'Feb', v: 51000 }, { m: 'Mar', v: 48000 },
  { m: 'Apr', v: 61000 }, { m: 'Maj', v: 59000 }, { m: 'Jun', v: 72000 },
];

const tones: StatusTone[] = ['draft', 'pending', 'success', 'paid', 'warning', 'danger', 'overdue', 'info'];
const toneLabels: Record<StatusTone, string> = {
  draft: 'Kladde', pending: 'Afventer', success: 'Bogført', paid: 'Betalt',
  warning: 'Pauset', danger: 'Fejl', overdue: 'Forfalden', info: 'Info',
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-[15px] font-semibold text-foreground">{title}</h2>
      {children}
    </section>
  );
}

export function UIGallery() {
  return (
    <div className="mx-auto max-w-5xl space-y-10 bg-background p-6 text-foreground">
      <PageHeader
        title="UI Lab"
        description="Fælles komponenter og tokens — Design System 2.0. Kun til udvikling."
        breadcrumbs={[{ label: 'Hjem', href: '/login' }, { label: 'UI Lab' }]}
        action={<Button variant="outline" size="sm">Sekundær handling</Button>}
      />

      <Section title="Amount — beløb (tabular-nums, da-DK)">
        <div className="card-depth-1 flex flex-wrap items-baseline gap-x-8 gap-y-2 p-4">
          <Amount value={1234567.89} size="lg" />
          <Amount value={1234567.89} />
          <Amount value={1234567.89} size="sm" />
          <Amount value={1234567.89} compact />
          <Amount value={-4520} />
          <Amount value={-4520} compact />
          <Amount value={null} />
        </div>
      </Section>

      <Section title="StatusPill — alle toner">
        <div className="card-depth-1 flex flex-wrap gap-2 p-4">
          {tones.map((t) => (
            <StatusPill key={t} tone={t} label={toneLabels[t]} />
          ))}
        </div>
      </Section>

      <Section title="StatCard — varianter (rolig hover, tabular værdier)">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard icon={FileText} label="Omsætning" value={1693000} variant="primary" trend={{ direction: 'up', value: 12 }} sparklineData={[3, 5, 4, 7, 6, 9]} />
          <StatsCard icon={Inbox} label="Udestående" value={196745} variant="amber" trend={{ direction: 'down', value: 4 }} />
          <StatsCard icon={FileText} label="Forfaldne" value={143335} variant="red" trend={{ direction: 'neutral', value: 0 }} />
          <StatsCard icon={Inbox} label="Betalte" value={4141590} variant="green" badge="48 stk" />
        </div>
      </Section>

      <Section title="DataTable — numeriske kolonner, tom tilstand">
        <DataTable>
          <TableHeader>
            <TableRow>
              <DataTableTh>Fakturanummer</DataTableTh>
              <DataTableTh>Kunde</DataTableTh>
              <DataTableTh numeric>Total</DataTableTh>
              <DataTableTh numeric>Status</DataTableTh>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <DataTableTd className="code">NE-2026-0049</DataTableTd>
              <DataTableTd>Copenhagen Digital Hub</DataTableTd>
              <DataTableTd numeric><Amount value={46460} /></DataTableTd>
              <DataTableTd><StatusPill tone="overdue" label="Forfalden" /></DataTableTd>
            </TableRow>
            <TableRow>
              <DataTableTd className="code">NE-2026-0048</DataTableTd>
              <DataTableTd>Nordic Cloud Partners</DataTableTd>
              <DataTableTd numeric><Amount value={101875} /></DataTableTd>
              <DataTableTd><StatusPill tone="paid" label="Betalt" /></DataTableTd>
            </TableRow>
          </TableBody>
        </DataTable>
        <DataTable>
          <TableHeader>
            <TableRow>
              <DataTableTh>Postering</DataTableTh>
              <DataTableTh numeric>Beløb</DataTableTh>
            </TableRow>
          </TableHeader>
          <TableBody>
            <DataTableEmpty colSpan={2}>
              <EmptyState icon={Inbox} title="Ingen posteringer endnu" description="Opret din første postering for at komme i gang." action={<Button size="sm">Ny postering</Button>} />
            </DataTableEmpty>
          </TableBody>
        </DataTable>
      </Section>

      <Section title="ChartCard — container + loading">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <ChartCard title="Omsætning pr. måned" description="Demo-data" actions={<span className="text-xs text-muted-foreground">2026</span>}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
                <XAxis dataKey="m" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} width={48} tickFormatter={(v: number) => `${v / 1000}k`} />
                <Line type="monotone" dataKey="v" stroke="var(--chart-1)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
          <ChartCard title="Likviditet" description="Indlæser…" loading height={260}>
            <div />
          </ChartCard>
        </div>
      </Section>

      <Section title="EmptyState — invitation til handling">
        <div className="card-depth-1 rounded-xl p-4">
          <EmptyState
            icon={FileText}
            title="Ingen fakturaer endnu"
            description="Opret din første faktura — den nummereres automatisk og sendes som e-faktura."
            action={<Button size="sm">Ny faktura</Button>}
          />
        </div>
      </Section>

      <Section title="Token-samples — semantiske farver">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          {[
            ['primary', 'bg-primary'], ['success', 'bg-success'], ['warning', 'bg-warning'],
            ['destructive', 'bg-destructive'], ['info', 'bg-info'], ['card', 'bg-card'],
            ['muted', 'bg-muted'], ['surface-sunken', 'bg-surface-sunken'],
          ].map(([name, cls]) => (
            <div key={name} className="space-y-1">
              <div className={`h-10 rounded-md border border-border ${cls}`} />
              <p className="text-xs text-muted-foreground">{name}</p>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}
