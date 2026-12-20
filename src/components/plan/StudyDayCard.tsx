'use client';

import { memo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Flag,
  Minus,
  Plus,
} from 'lucide-react';
import type { PlanViewMode } from '@/components/plan/PlanToolbar';
import { GlassCard } from '@/components/ui/GlassCard';
import { cn } from '@/lib/utils';
import type {
  DailyLogEntry,
  SessionBlockKey,
  StudyDay,
} from '@/types/dashboard';

export interface StudyDayCardProps {
  studyDay: StudyDay;
  log: DailyLogEntry;
  isToday: boolean;
  isFocusedDay: boolean;
  goalHours: number;
  viewMode: PlanViewMode;
  onToggleBlock: (date: string, key: SessionBlockKey) => void;
  onAdjustHours: (date: string, delta: number) => void;
  onToggleBonus: (date: string) => void;
  onToggleHabit: (date: string) => void;
  onOpenOnToday: (dayNumber: number) => void;
}

const PHASE_STYLES: Record<
  StudyDay['phase'],
  { bg: string; border: string; color: string }
> = {
  'Core Prep': {
    bg: 'rgba(129, 140, 248, 0.15)',
    border: 'rgba(129, 140, 248, 0.36)',
    color: '#A5B4FC',
  },
  'Revision Blitz': {
    bg: 'rgba(251, 191, 36, 0.15)',
    border: 'rgba(251, 191, 36, 0.38)',
    color: '#FCD34D',
  },
  'Mock & Launch': {
    bg: 'rgba(251, 113, 133, 0.16)',
    border: 'rgba(251, 113, 133, 0.4)',
    color: '#FDA4AF',
  },
  'Warm-Up Rounds': {
    bg: 'rgba(52, 211, 153, 0.15)',
    border: 'rgba(52, 211, 153, 0.36)',
    color: '#6EE7B7',
  },
};

function formatHours(hours: number): string {
  return Number.isInteger(hours) ? `${hours}h` : `${hours.toFixed(1)}h`;
}

function StudyDayCardInner({
  studyDay,
  log,
  isToday,
  isFocusedDay,
  goalHours,
  viewMode,
  onToggleBlock,
  onAdjustHours,
  onToggleBonus,
  onToggleHabit,
  onOpenOnToday,
}: StudyDayCardProps) {
  const [compactExpanded, setCompactExpanded] = useState(false);

  const completedCount = studyDay.blocks.filter((b) =>
    log.completedBlocks.includes(b.key)
  ).length;
  const pct = Math.round((completedCount / Math.max(studyDay.blocks.length, 1)) * 100);
  const allCleared = completedCount >= 4;
  const paddedDay = `D${String(studyDay.day).padStart(2, '0')}`;
  const phaseStyle = PHASE_STYLES[studyDay.phase];
  const blockA = studyDay.blocks[0];

  const showDetailedBlocks = viewMode === 'detailed' || compactExpanded;

  return (
    <div id={`plan-day-${studyDay.day}`} className="scroll-mt-6">
      <GlassCard
        glow={isFocusedDay || studyDay.milestone !== undefined}
        padding={viewMode === 'compact' && !compactExpanded ? 'sm' : 'md'}
        className={cn(
          'h-full transition-shadow',
          (isFocusedDay || isToday) && 'ring-1 ring-[var(--accent-hex)]'
        )}
      >
        <div className="flex h-full flex-col justify-between gap-3.5">
          {/* Top Header */}
          <div className="space-y-3">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
              {/* Left Day Badge + Title + Meta Pills */}
              <div className="flex min-w-0 items-start gap-3">
                <div
                  className="tabular-nums-strict flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-xs font-bold"
                  style={
                    allCleared
                      ? {
                          backgroundColor: 'var(--accent-hex)',
                          color: '#0f172a',
                          boxShadow: '0 6px 18px -6px var(--accent-glow)',
                        }
                      : {
                          backgroundColor:
                            'rgba(var(--glass-border-base), 0.09)',
                          color: 'var(--text-primary)',
                          border:
                            '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                        }
                  }
                >
                  {paddedDay}
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                      {studyDay.weekday}, {studyDay.displayDate}
                    </h2>
                    <span
                      className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
                      style={{
                        backgroundColor: 'var(--accent-glow)',
                        border:
                          '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                        color: 'var(--text-primary)',
                      }}
                    >
                      L{studyDay.level} · {studyDay.levelTitle}
                    </span>
                    <span
                      className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
                      style={{
                        backgroundColor: phaseStyle.bg,
                        border: `1px solid ${phaseStyle.border}`,
                        color: phaseStyle.color,
                      }}
                    >
                      {studyDay.phase}
                    </span>
                    {isToday && (
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-semibold text-slate-950"
                        style={{ backgroundColor: 'var(--accent-hex)' }}
                      >
                        Today
                      </span>
                    )}
                    {isFocusedDay && !isToday && (
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                        style={{
                          backgroundColor: 'var(--accent-glow)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        Active
                      </span>
                    )}
                  </div>

                  {studyDay.milestone && (
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                      style={{
                        backgroundColor: 'var(--accent-glow)',
                        color: 'var(--text-primary)',
                        border:
                          '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                      }}
                    >
                      <Flag
                        className="h-2.5 w-2.5"
                        style={{ color: 'var(--accent-hex)' }}
                      />
                      {studyDay.milestone}
                    </span>
                  )}
                </div>
              </div>

              {/* Right Controls */}
              <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                <span className="tabular-nums-strict text-xs font-medium text-[var(--text-muted)]">
                  {completedCount}/4 blocks
                </span>

                {/* Inline Hour Stepper */}
                <div
                  className="inline-flex items-center rounded-xl p-0.5"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
                    border:
                      '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onAdjustHours(studyDay.date, -0.5)}
                    disabled={log.studyHours <= 0}
                    aria-label={`Decrease study hours for Day ${studyDay.day}`}
                    className="flex h-6 w-6 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span
                    className="tabular-nums-strict min-w-[34px] px-1 text-center text-[11px] font-semibold text-[var(--text-primary)]"
                    title={`Goal: ${goalHours}h`}
                  >
                    {formatHours(log.studyHours)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onAdjustHours(studyDay.date, 0.5)}
                    aria-label={`Increase study hours for Day ${studyDay.day}`}
                    className="flex h-6 w-6 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>

                {log.dsaProblems.length > 0 && (
                  <span
                    className="tabular-nums-strict rounded-full px-2 py-0.5 text-[10px] font-semibold"
                    style={{
                      backgroundColor: 'var(--accent-glow)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {log.dsaProblems.length} DSA
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => onOpenOnToday(studyDay.day)}
                  className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] transition-opacity hover:opacity-85"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                    border:
                      '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.9))',
                  }}
                >
                  <span>Open on Today</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              </div>
            </div>

            {/* Slim Progress Bar */}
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

          {/* Compact Preview Mode */}
          {viewMode === 'compact' && !compactExpanded && (
            <div className="space-y-3">
              {blockA && (
                <p
                  className="line-clamp-1 text-xs text-[var(--text-muted)]"
                  title={blockA.task}
                >
                  <span className="font-semibold text-[var(--text-primary)]">
                    DSA:{' '}
                  </span>
                  {blockA.task}
                </p>
              )}

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {studyDay.blocks.map((block) => {
                    const isDone = log.completedBlocks.includes(block.key);
                    return (
                      <motion.button
                        key={block.key}
                        type="button"
                        whileTap={{ scale: 0.92 }}
                        onClick={() => onToggleBlock(studyDay.date, block.key)}
                        aria-pressed={isDone}
                        title={`${block.label} (${block.category}): ${block.task}`}
                        className="flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-hex)]"
                        style={
                          isDone
                            ? {
                                backgroundColor: 'var(--accent-hex)',
                                color: '#0f172a',
                                boxShadow: '0 4px 12px -4px var(--accent-glow)',
                              }
                            : {
                                backgroundColor:
                                  'rgba(var(--glass-border-base), 0.08)',
                                border:
                                  '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                                color: 'var(--text-primary)',
                              }
                        }
                      >
                        {isDone ? <Check className="h-3.5 w-3.5" /> : block.key}
                      </motion.button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setCompactExpanded(true)}
                  className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
                  }}
                >
                  Details
                  <ChevronDown className="h-3 w-3" />
                </button>
              </div>
            </div>
          )}

          {/* Detailed 2x2 Blocks Grid */}
          {showDetailedBlocks && (
            <div className="space-y-3">
              <div
                className={cn(
                  'grid gap-3',
                  viewMode === 'detailed' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
                )}
              >
                {studyDay.blocks.map((block) => {
                  const isDone = log.completedBlocks.includes(block.key);

                  return (
                    <motion.button
                      key={block.key}
                      type="button"
                      whileTap={{ scale: 0.99 }}
                      onClick={() => onToggleBlock(studyDay.date, block.key)}
                      aria-pressed={isDone}
                      className="flex w-full items-start gap-3 rounded-2xl p-3.5 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-hex)]"
                      style={
                        isDone
                          ? {
                              background:
                                'linear-gradient(135deg, var(--accent-glow) 0%, rgba(var(--glass-bg-base), 0.14) 100%)',
                              border: '1px solid var(--accent-hex)',
                              boxShadow: '0 8px 24px -10px var(--accent-glow)',
                            }
                          : {
                              backgroundColor:
                                'rgba(var(--glass-border-base), 0.05)',
                              border:
                                '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                            }
                      }
                    >
                      <span
                        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                        style={
                          isDone
                            ? {
                                backgroundColor: 'var(--accent-hex)',
                                color: '#0f172a',
                              }
                            : {
                                backgroundColor:
                                  'rgba(var(--glass-border-base), 0.1)',
                                color: 'var(--text-primary)',
                              }
                        }
                      >
                        {isDone ? <Check className="h-3.5 w-3.5" /> : block.key}
                      </span>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="text-xs font-semibold text-[var(--text-primary)]">
                            {block.label} · {block.category}
                          </span>
                          <span className="tabular-nums-strict text-[10px] text-[var(--text-muted)]">
                            {block.durationLabel}
                          </span>
                          {isDone && (
                            <span
                              className="rounded-full px-1.5 py-0.5 text-[10px] font-semibold text-slate-950"
                              style={{ backgroundColor: 'var(--accent-hex)' }}
                            >
                              Done
                            </span>
                          )}
                        </div>
                        <p
                          className={cn(
                            'text-xs leading-relaxed',
                            isDone
                              ? 'text-[var(--text-muted)] line-through opacity-85'
                              : 'text-[var(--text-muted)]'
                          )}
                        >
                          {block.task}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Bottom Meta Toggle Row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onToggleBonus(studyDay.date)}
                    aria-pressed={log.bonusChecked}
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors"
                    style={{
                      backgroundColor: log.bonusChecked
                        ? 'var(--accent-glow)'
                        : 'rgba(var(--glass-border-base), 0.05)',
                      border: `1px solid ${
                        log.bonusChecked
                          ? 'var(--accent-hex)'
                          : 'rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))'
                      }`,
                      color: log.bonusChecked
                        ? 'var(--text-primary)'
                        : 'var(--text-muted)',
                    }}
                  >
                    <Check
                      className={cn(
                        'h-3 w-3',
                        !log.bonusChecked && 'opacity-40'
                      )}
                    />
                    Phone away
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleHabit(studyDay.date)}
                    aria-pressed={log.habitDone}
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors"
                    style={{
                      backgroundColor: log.habitDone
                        ? 'var(--accent-glow)'
                        : 'rgba(var(--glass-border-base), 0.05)',
                      border: `1px solid ${
                        log.habitDone
                          ? 'var(--accent-hex)'
                          : 'rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))'
                      }`,
                      color: log.habitDone
                        ? 'var(--text-primary)'
                        : 'var(--text-muted)',
                    }}
                  >
                    <Check
                      className={cn('h-3 w-3', !log.habitDone && 'opacity-40')}
                    />
                    Habit done
                  </button>

                  {log.quickNotes.length > 0 && (
                    <span
                      className="tabular-nums-strict rounded-full px-2.5 py-1 text-[11px] text-[var(--text-muted)]"
                      style={{
                        backgroundColor: 'rgba(var(--glass-border-base), 0.05)',
                      }}
                    >
                      {log.quickNotes.length} note
                      {log.quickNotes.length === 1 ? '' : 's'}
                    </span>
                  )}
                </div>

                {viewMode === 'compact' && compactExpanded && (
                  <button
                    type="button"
                    onClick={() => setCompactExpanded(false)}
                    className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                    style={{
                      backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
                    }}
                  >
                    Collapse
                    <ChevronDown className="h-3 w-3 rotate-180" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}

export const StudyDayCard = memo(StudyDayCardInner);

export default StudyDayCard;
