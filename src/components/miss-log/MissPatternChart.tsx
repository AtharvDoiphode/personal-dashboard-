'use client';

import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { MissLogEntry } from '@/types/dashboard';

export interface MissPatternChartProps {
  entries: MissLogEntry[];
  selectedPattern: string | null;
  onSelectPattern: (pattern: string) => void;
}

interface PatternDatum {
  pattern: string;
  open: number;
  resolved: number;
  total: number;
  displayCount: number;
}

interface PatternTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: PatternDatum }>;
}

function MissPatternTooltip({ active, payload }: PatternTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const datum = payload[0]?.payload;
  if (!datum) {
    return null;
  }

  return (
    <div
      className="glass-panel rounded-2xl px-3.5 py-2.5 text-xs shadow-xl"
      style={{
        border:
          '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) + 0.08))',
      }}
    >
      <p className="font-semibold text-[var(--text-primary)]">{datum.pattern}</p>
      <div className="mt-1.5 space-y-0.5 text-[11px]">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[var(--text-muted)]">Open</span>
          <span
            className="tabular-nums-strict font-semibold"
            style={{ color: 'var(--accent-hex)' }}
          >
            {datum.open}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[var(--text-muted)]">Resolved</span>
          <span className="tabular-nums-strict font-semibold text-[var(--text-primary)]">
            {datum.resolved}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[var(--text-muted)]">Total</span>
          <span className="tabular-nums-strict font-semibold text-[var(--text-primary)]">
            {datum.total}
          </span>
        </div>
      </div>
    </div>
  );
}

export function MissPatternChart({
  entries,
  selectedPattern,
  onSelectPattern,
}: MissPatternChartProps) {
  const [scope, setScope] = useState<'open' | 'all'>('open');

  const data = useMemo<PatternDatum[]>(() => {
    const counts = new Map<
      string,
      { open: number; resolved: number; total: number }
    >();

    for (const entry of entries) {
      const label = entry.pattern.trim() || 'General Pattern';
      const existing = counts.get(label) ?? { open: 0, resolved: 0, total: 0 };
      if (entry.resolved) {
        existing.resolved += 1;
      } else {
        existing.open += 1;
      }
      existing.total += 1;
      counts.set(label, existing);
    }

    const rows: PatternDatum[] = [];
    for (const [pattern, bucket] of counts.entries()) {
      const displayCount = scope === 'open' ? bucket.open : bucket.total;
      if (displayCount <= 0) continue;
      rows.push({
        pattern,
        open: bucket.open,
        resolved: bucket.resolved,
        total: bucket.total,
        displayCount,
      });
    }

    rows.sort((a, b) => {
      if (b.displayCount !== a.displayCount) {
        return b.displayCount - a.displayCount;
      }
      return a.pattern.localeCompare(b.pattern);
    });

    return rows.slice(0, 8);
  }, [entries, scope]);

  return (
    <div
      className="space-y-3 rounded-2xl p-4"
      style={{
        backgroundColor: 'rgba(var(--glass-border-base), 0.04)',
        border:
          '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))',
      }}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-[var(--text-primary)]">
            Top Missed Patterns
          </span>
          <span className="text-[11px] text-[var(--text-muted)]">
            Click a bar to filter
          </span>
        </div>

        <div
          className="inline-flex items-center rounded-xl p-0.5"
          style={{
            backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
            border:
              '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))',
          }}
        >
          {(
            [
              { value: 'open', label: 'Open' },
              { value: 'all', label: 'All' },
            ] as const
          ).map((opt) => {
            const active = scope === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setScope(opt.value)}
                aria-pressed={active}
                className="rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors"
                style={{
                  backgroundColor: active
                    ? 'var(--accent-glow)'
                    : 'transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {data.length === 0 ? (
        <div
          className="flex h-[108px] items-center justify-center rounded-xl px-4 text-center text-xs text-[var(--text-muted)]"
          style={{
            backgroundColor: 'rgba(var(--glass-border-base), 0.03)',
          }}
        >
          Log missed problems to visualize your weak patterns.
        </div>
      ) : (
        <div className="h-[190px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={data}
              margin={{ top: 4, right: 20, left: 4, bottom: 4 }}
            >
              <XAxis type="number" allowDecimals={false} hide />
              <YAxis
                type="category"
                dataKey="pattern"
                width={132}
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
              />
              <Tooltip
                content={<MissPatternTooltip />}
                cursor={{
                  fill: 'rgba(var(--glass-border-base), 0.08)',
                  radius: 6,
                }}
              />
              <Bar
                dataKey="displayCount"
                radius={[0, 6, 6, 0]}
                barSize={14}
                cursor="pointer"
                onClick={(_barData, index) => {
                  const datum = data[index];
                  if (datum) {
                    onSelectPattern(datum.pattern);
                  }
                }}
              >
                {data.map((entry) => {
                  const isSelected = selectedPattern === entry.pattern;
                  const fillOpacity = selectedPattern
                    ? isSelected
                      ? 1
                      : 0.3
                    : 0.55;

                  return (
                    <Cell
                      key={entry.pattern}
                      fill="var(--accent-hex)"
                      fillOpacity={fillOpacity}
                      stroke={isSelected ? 'var(--accent-hex)' : 'transparent'}
                      strokeWidth={isSelected ? 1.5 : 0}
                    />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export default MissPatternChart;
