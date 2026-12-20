'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Clock, Moon } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import {
  DAILY_TIMETABLE,
  DAY_START_MINUTES,
  HARD_STOP_MINUTES,
  WORK_TIMETABLE_SLOTS,
} from '@/data/timetableData';
import { cn } from '@/lib/utils';
import type {
  DailyLogEntry,
  SessionBlockKey,
  StudyDay,
  TimetableSlot,
} from '@/types/dashboard';

export interface DailyTimetableCardProps {
  studyDay: StudyDay;
  log: DailyLogEntry;
  isToday: boolean;
  hydrated: boolean;
  onToggleSlot: (
    date: string,
    slotId: string,
    label: string,
    linkedBlockKey?: SessionBlockKey
  ) => void;
}

function stripMeridiem(timeStr: string): string {
  return timeStr.replace(/^0/, '').replace(/\s?(AM|PM)$/i, '');
}

function getSlotDone(slot: TimetableSlot, log: DailyLogEntry): boolean {
  const slotList = log.completedTimetableSlots ?? [];
  if (slotList.includes(slot.id)) {
    return true;
  }
  if (
    slot.linkedBlockKey !== undefined &&
    log.completedBlocks.includes(slot.linkedBlockKey)
  ) {
    return true;
  }
  return false;
}

export function DailyTimetableCard({
  studyDay,
  log,
  isToday,
  hydrated,
  onToggleSlot,
}: DailyTimetableCardProps) {
  const [currentMinutes, setCurrentMinutes] = useState<number | null>(null);

  useEffect(() => {
    if (!hydrated || !isToday) {
      return;
    }

    let cancelled = false;
    const updateClock = () => {
      if (cancelled) return;
      const now = new Date();
      setCurrentMinutes(now.getHours() * 60 + now.getMinutes());
    };

    queueMicrotask(updateClock);
    const intervalId = window.setInterval(updateClock, 30_000);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [hydrated, isToday]);

  const effectiveMinutes = hydrated && isToday ? currentMinutes : null;

  const blockTaskMap = useMemo(() => {
    const map = new Map<SessionBlockKey, string>();
    for (const block of studyDay.blocks) {
      map.set(block.key, block.task);
    }
    return map;
  }, [studyDay.blocks]);

  const doneWorkCount = useMemo(() => {
    let count = 0;
    for (const slot of WORK_TIMETABLE_SLOTS) {
      if (getSlotDone(slot, log)) {
        count += 1;
      }
    }
    return count;
  }, [log]);

  const totalWorkCount = WORK_TIMETABLE_SLOTS.length;
  const pct = Math.round((doneWorkCount / Math.max(totalWorkCount, 1)) * 100);
  const isAfterHardStop =
    effectiveMinutes !== null && effectiveMinutes >= HARD_STOP_MINUTES;
  const isBeforeStart =
    effectiveMinutes !== null && effectiveMinutes < DAY_START_MINUTES;

  const sessionPill = (() => {
    if (effectiveMinutes === null) return null;
    if (isBeforeStart) {
      return {
        label: 'Starts 10:00 AM',
        bg: 'rgba(var(--glass-border-base), 0.08)',
        color: 'var(--text-muted)',
        border: 'rgba(var(--glass-border-base), var(--glass-border-alpha))',
      };
    }
    if (isAfterHardStop) {
      return {
        label: 'Off Duty (7 PM+)',
        bg: 'rgba(52, 211, 153, 0.16)',
        color: '#34D399',
        border: 'rgba(52, 211, 153, 0.4)',
      };
    }
    return {
      label: 'In Session',
      bg: 'var(--accent-glow)',
      color: 'var(--text-primary)',
      border: 'var(--accent-hex)',
    };
  })();

  return (
    <GlassCard padding="md" className="h-full">
      <div className="space-y-4">
        {/* Minimal Header */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <Clock
                  className="h-4 w-4"
                  style={{ color: 'var(--accent-hex)' }}
                />
                <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)] sm:text-base">
                  Daily Timetable
                </h2>
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  style={{
                    backgroundColor: 'var(--accent-glow)',
                    color: 'var(--text-primary)',
                    border: '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                  }}
                >
                  Level {studyDay.level} · {studyDay.levelTitle}
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                10:00 AM – 7:00 PM · Hard stop at 7 PM
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {sessionPill && (
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: sessionPill.bg,
                    border: `1px solid ${sessionPill.border}`,
                    color: sessionPill.color,
                  }}
                >
                  {sessionPill.label}
                </span>
              )}
              <span className="tabular-nums-strict text-xs font-semibold text-[var(--text-primary)]">
                {doneWorkCount}/{totalWorkCount} done
              </span>
            </div>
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

        {/* 10-Row Clean Timeline */}
        <div className="space-y-2">
          {DAILY_TIMETABLE.map((slot) => {
            if (slot.kind === 'break') {
              return (
                <div
                  key={slot.id}
                  className="flex items-center gap-3 px-2 py-1 text-[11px] text-[var(--text-muted)]"
                >
                  <span
                    aria-hidden="true"
                    className="h-px flex-1"
                    style={{
                      backgroundColor: 'rgba(var(--glass-border-base), 0.1)',
                    }}
                  />
                  <span className="tabular-nums-strict shrink-0">
                    {slot.startTime.replace(/^0/, '')} –{' '}
                    {slot.endTime.replace(/^0/, '')} · {slot.title} ·{' '}
                    {slot.durationLabel}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-px flex-1"
                    style={{
                      backgroundColor: 'rgba(var(--glass-border-base), 0.1)',
                    }}
                  />
                </div>
              );
            }

            const isDone = getSlotDone(slot, log);
            const isNow =
              effectiveMinutes !== null &&
              effectiveMinutes >= slot.startMinutes &&
              effectiveMinutes < slot.endMinutes;
            const taskText =
              (slot.linkedBlockKey
                ? blockTaskMap.get(slot.linkedBlockKey)
                : undefined) ?? slot.defaultTask;

            return (
              <motion.button
                key={slot.id}
                type="button"
                whileTap={{ scale: 0.99 }}
                onClick={() =>
                  onToggleSlot(
                    studyDay.date,
                    slot.id,
                    slot.title,
                    slot.linkedBlockKey
                  )
                }
                aria-pressed={isDone}
                className="relative flex w-full items-start gap-3 overflow-hidden rounded-2xl px-3 py-2.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-hex)] sm:items-center"
                style={
                  isDone
                    ? {
                        backgroundColor: 'rgba(var(--glass-border-base), 0.05)',
                        border:
                          '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.75))',
                      }
                    : isNow
                      ? {
                          backgroundColor: 'var(--accent-glow)',
                          border: '1px solid var(--accent-hex)',
                        }
                      : {
                          backgroundColor:
                            'rgba(var(--glass-border-base), 0.04)',
                          border:
                            '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.8))',
                        }
                }
              >
                {/* Left Accent Bar for Active NOW Slot */}
                {isNow && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-1"
                    style={{ backgroundColor: 'var(--accent-hex)' }}
                  />
                )}

                {/* Fixed-Width Left Time Column */}
                <span className="tabular-nums-strict w-[78px] shrink-0 pt-0.5 text-[11px] font-medium text-[var(--text-muted)] sm:pt-0">
                  {stripMeridiem(slot.startTime)} – {stripMeridiem(slot.endTime)}
                </span>

                {/* Check Circle */}
                <span
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors sm:mt-0"
                  style={
                    isDone
                      ? {
                          backgroundColor: 'var(--accent-hex)',
                          borderColor: 'var(--accent-hex)',
                          color: '#0f172a',
                        }
                      : {
                          backgroundColor: 'transparent',
                          borderColor: 'rgba(var(--glass-border-base), 0.32)',
                        }
                  }
                >
                  {isDone && <Check className="h-3 w-3 stroke-[2.8]" />}
                </span>

                {/* Title + Task */}
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={cn(
                        'text-xs font-semibold sm:text-[13px]',
                        isDone
                          ? 'text-[var(--text-muted)] line-through'
                          : 'text-[var(--text-primary)]'
                      )}
                    >
                      {slot.title}
                    </span>
                    {isNow && (
                      <span
                        className="rounded-full px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-slate-950"
                        style={{ backgroundColor: 'var(--accent-hex)' }}
                      >
                        NOW
                      </span>
                    )}
                  </div>
                  <p
                    className={cn(
                      'line-clamp-2 text-[11px] leading-snug text-[var(--text-muted)]',
                      isDone && 'opacity-70'
                    )}
                  >
                    {taskText}
                  </p>
                </div>

                {/* Duration Pill */}
                <span
                  className="tabular-nums-strict hidden shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)] sm:inline-flex"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                  }}
                >
                  {slot.durationLabel}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* 7:00 PM Hard Stop Footer Banner */}
        <div
          className="flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-xs transition-colors"
          style={
            isAfterHardStop
              ? {
                  backgroundColor: 'rgba(52, 211, 153, 0.14)',
                  border: '1px solid rgba(52, 211, 153, 0.42)',
                  color: '#6EE7B7',
                }
              : {
                  backgroundColor: 'rgba(var(--glass-border-base), 0.04)',
                  border:
                    '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.75))',
                  color: 'var(--text-muted)',
                }
          }
        >
          <Moon className="h-4 w-4 shrink-0" />
          <span className="leading-snug">
            <strong
              className={
                isAfterHardStop
                  ? 'text-[#A7F3D0]'
                  : 'text-[var(--text-primary)]'
              }
            >
              7:00 PM Hard Stop
            </strong>{' '}
            — Nothing after this. Gym, dinner, family, rest.
          </span>
        </div>
      </div>
    </GlassCard>
  );
}

export default DailyTimetableCard;
