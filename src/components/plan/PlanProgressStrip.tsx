'use client';

import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { STUDY_PLAN_DAYS } from '@/data/studyPlanData';
import type { DailyLogEntry, StudyDay } from '@/types/dashboard';

export interface PlanProgressStripProps {
  dailyLogs: Record<string, DailyLogEntry>;
  goalHours: number;
  activeDay: number;
  onSelectDay: (dayNumber: number) => void;
}

interface ChartDatum {
  day: number;
  label: string;
  displayDate: string;
  hours: number;
  blocksDone: number;
  dsaCount: number;
  phase: StudyDay['phase'];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: ChartDatum }>;
}

const X_AXIS_TICKS = ['D1', 'D5', 'D10', 'D15', 'D20', 'D26', 'D31'];

function PlanChartTooltip({ active, payload }: CustomTooltipProps) {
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
      <p className="font-semibold text-[var(--text-primary)]">
        Day {datum.day} · {datum.displayDate}
      </p>
      <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
        {datum.phase}
      </p>
      <div className="mt-2 space-y-0.5 text-[11px]">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[var(--text-muted)]">Hours</span>
          <span className="tabular-nums-strict font-semibold text-[var(--text-primary)]">
            {datum.hours.toFixed(1)}h
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[var(--text-muted)]">Blocks</span>
          <span className="tabular-nums-strict font-semibold text-[var(--text-primary)]">
            {datum.blocksDone} / 4
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[var(--text-muted)]">DSA</span>
          <span
            className="tabular-nums-strict font-semibold"
            style={{ color: 'var(--accent-hex)' }}
          >
            {datum.dsaCount}
          </span>
        </div>
      </div>
    </div>
  );
}

export function PlanProgressStrip({
  dailyLogs,
  goalHours,
  activeDay,
  onSelectDay,
}: PlanProgressStripProps) {
  const { data, maxHours, avgLoggedHours } = useMemo(() => {
    let highest = 0;
    let loggedSum = 0;
    let loggedDaysCount = 0;
    const items: ChartDatum[] = [];

    for (const dayItem of STUDY_PLAN_DAYS) {
      const log = dailyLogs[dayItem.date];
      const hours = log ? log.studyHours : 0;
      const blocksDone = log ? log.completedBlocks.length : 0;
      const dsaCount = log ? log.dsaProblems.length : 0;

      if (hours > highest) highest = hours;
      if (hours > 0) {
        loggedSum += hours;
        loggedDaysCount += 1;
      }

      items.push({
        day: dayItem.day,
        label: `D${dayItem.day}`,
        displayDate: dayItem.displayDate,
        hours,
        blocksDone,
        dsaCount,
        phase: dayItem.phase,
      });
    }

    return {
      data: items,
      maxHours: highest,
      avgLoggedHours: loggedDaysCount > 0 ? loggedSum / loggedDaysCount : 0,
    };
  }, [dailyLogs]);

  const yDomainMax = Math.max(goalHours + 1, maxHours + 1);

  return (
    <div
      className="space-y-3 rounded-2xl p-4"
      style={{
        backgroundColor: 'rgba(var(--glass-border-base), 0.04)',
        border:
          '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))',
      }}
    >
      {/* Header & Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="font-semibold text-[var(--text-primary)]">
            31-Day Output Rhythm
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
            <span
              className="h-2 w-2 rounded-sm"
              style={{ backgroundColor: 'var(--accent-hex)' }}
            />
            4/4 cleared
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
            <span
              className="h-2 w-2 rounded-sm"
              style={{ backgroundColor: 'var(--accent-hex)', opacity: 0.5 }}
            />
            In progress
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
            <span
              className="h-2 w-2 rounded-sm"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.22)',
              }}
            />
            Unstarted
          </span>
          <span className="tabular-nums-strict inline-flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
            <span
              className="inline-block w-3 border-t border-dashed"
              style={{ borderColor: 'var(--accent-hex)' }}
            />
            Goal: {goalHours}h
          </span>
        </div>

        <span className="tabular-nums-strict text-[11px] font-medium text-[var(--text-muted)]">
          Avg {avgLoggedHours.toFixed(1)}h / logged day
        </span>
      </div>

      {/* Responsive Bar Chart */}
      <div className="h-[156px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 6, left: 6, bottom: 2 }}
            barCategoryGap="22%"
          >
            <XAxis
              dataKey="label"
              ticks={X_AXIS_TICKS}
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
              dy={4}
            />
            <YAxis hide domain={[0, yDomainMax]} />
            <ReferenceLine
              y={goalHours}
              stroke="var(--accent-hex)"
              strokeDasharray="4 4"
              strokeOpacity={0.55}
            />
            <Tooltip
              content={<PlanChartTooltip />}
              cursor={{
                fill: 'rgba(var(--glass-border-base), 0.08)',
                radius: 6,
              }}
            />
            <Bar
              dataKey="hours"
              radius={[5, 5, 2, 2]}
              cursor="pointer"
              onClick={(_barData, index) => {
                const datum = data[index];
                if (datum) {
                  onSelectDay(datum.day);
                }
              }}
            >
              {data.map((entry) => {
                const isCleared = entry.blocksDone >= 4;
                const isPartial = entry.hours > 0 || entry.blocksDone > 0;
                const isActive = entry.day === activeDay;

                return (
                  <Cell
                    key={entry.day}
                    fill={
                      isCleared || isPartial
                        ? 'var(--accent-hex)'
                        : 'rgba(var(--glass-border-base), 0.16)'
                    }
                    fillOpacity={isCleared ? 1 : isPartial ? 0.5 : 1}
                    stroke={isActive ? 'var(--accent-hex)' : 'transparent'}
                    strokeWidth={isActive ? 1.5 : 0}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default PlanProgressStrip;
