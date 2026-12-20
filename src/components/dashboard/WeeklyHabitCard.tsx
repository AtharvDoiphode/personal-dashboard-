'use client';

import { addDays, format, parseISO, startOfWeek } from 'date-fns';
import { Check, Sparkles } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { cn } from '@/lib/utils';
import type { DailyLogEntry } from '@/types/dashboard';

export interface WeeklyHabitCardProps {
  habitLabel: string;
  targetDays: number;
  todayKey: string;
  dailyLogs: Record<string, DailyLogEntry>;
  hydrated: boolean;
  onToggleHabitDate: (date: string) => void;
}

const WEEK_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function WeeklyHabitCard({
  habitLabel,
  targetDays,
  todayKey,
  dailyLogs,
  hydrated,
  onToggleHabitDate,
}: WeeklyHabitCardProps) {
  const safeTarget = Math.max(targetDays, 1);

  const weekDays = (() => {
    try {
      const monday = startOfWeek(parseISO(todayKey), { weekStartsOn: 1 });
      return WEEK_LETTERS.map((letter, idx) => {
        const current = addDays(monday, idx);
        const dateKey = format(current, 'yyyy-MM-dd');
        const dayNum = format(current, 'd');
        const done = Boolean(dailyLogs[dateKey]?.habitDone);
        return {
          letter,
          dateKey,
          dayNum,
          done,
          isToday: hydrated && dateKey === todayKey,
        };
      });
    } catch {
      return [];
    }
  })();

  const doneCount = weekDays.filter((d) => d.done).length;
  const pct = Math.min(100, Math.round((doneCount / safeTarget) * 100));

  return (
    <GlassCard padding="md" className="flex h-full flex-col">
      <div className="flex h-full flex-col justify-between gap-4">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.09)',
                  color: 'var(--accent-hex)',
                }}
              >
                <Sparkles className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                Habit of the week
              </h2>
            </div>

            <span
              className="tabular-nums-strict rounded-full px-2.5 py-1 text-[11px] font-medium"
              style={{
                backgroundColor:
                  doneCount >= safeTarget
                    ? 'var(--accent-glow)'
                    : 'rgba(var(--glass-border-base), 0.07)',
                color:
                  doneCount >= safeTarget
                    ? 'var(--text-primary)'
                    : 'var(--text-muted)',
              }}
            >
              {doneCount} / {safeTarget} days
            </span>
          </div>

          <p className="text-xs leading-relaxed text-[var(--text-muted)]">
            {habitLabel}
          </p>
        </div>

        {/* 7-Day Dot Grid */}
        <div className="grid grid-cols-7 gap-2">
          {weekDays.map((day) => (
            <button
              key={day.dateKey}
              type="button"
              onClick={() => onToggleHabitDate(day.dateKey)}
              aria-pressed={day.done}
              aria-label={`Toggle habit for ${day.dateKey}`}
              className="group flex flex-col items-center gap-1.5 rounded-xl py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-hex)]"
            >
              <span
                className={cn(
                  'text-[10px] font-medium',
                  day.isToday
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)]'
                )}
              >
                {day.letter}
              </span>
              <span
                className="tabular-nums-strict flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold transition-all duration-200 group-hover:scale-105"
                style={{
                  backgroundColor: day.done
                    ? 'var(--accent-hex)'
                    : 'rgba(var(--glass-border-base), 0.08)',
                  color: day.done ? '#0f172a' : 'var(--text-primary)',
                  border: day.isToday
                    ? '2px solid var(--accent-hex)'
                    : '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                  boxShadow: day.done
                    ? '0 6px 18px -6px var(--accent-glow)'
                    : undefined,
                }}
              >
                {day.done ? <Check className="h-4 w-4" /> : day.dayNum}
              </span>
            </button>
          ))}
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
            <span>Weekly consistency</span>
            <span
              className="tabular-nums-strict font-semibold"
              style={{ color: 'var(--accent-hex)' }}
            >
              {pct}%
            </span>
          </div>
          <div
            className="h-1.5 w-full overflow-hidden rounded-full"
            style={{
              backgroundColor: 'rgba(var(--glass-border-base), 0.1)',
            }}
          >
            <div
              className="h-full rounded-full transition-[width] duration-300 ease-out"
              style={{
                width: `${pct}%`,
                backgroundColor: 'var(--accent-hex)',
              }}
            />
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

export default WeeklyHabitCard;
