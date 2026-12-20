'use client';

import { memo, useMemo, useState } from 'react';
import { addDays, format, parseISO } from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Pause, Play, Snowflake } from 'lucide-react';
import { ChallengeIcon } from '@/components/challenges/ChallengeIcon';
import { GlassCard } from '@/components/ui/GlassCard';
import { cn } from '@/lib/utils';
import type {
  ChallengeDefinition,
  ChallengeDifficulty,
  ChallengeProgress,
} from '@/types/dashboard';

export interface ChallengeCardProps {
  challenge: ChallengeDefinition;
  progress: ChallengeProgress;
  todayKey: string;
  onToggleActive: (challengeId: string) => void;
  onMarkDay: (
    challengeId: string,
    date: string,
    mode: 'done' | 'joker' | 'clear'
  ) => void;
}

const DIFFICULTY_STYLES: Record<
  ChallengeDifficulty,
  { color: string; bg: string; border: string }
> = {
  Easy: {
    color: '#34D399',
    bg: 'rgba(52, 211, 153, 0.14)',
    border: 'rgba(52, 211, 153, 0.34)',
  },
  Steady: {
    color: '#FBBF24',
    bg: 'rgba(251, 191, 36, 0.14)',
    border: 'rgba(251, 191, 36, 0.34)',
  },
  Bold: {
    color: '#FDA4AF',
    bg: 'rgba(251, 113, 133, 0.15)',
    border: 'rgba(251, 113, 133, 0.38)',
  },
};

const RING_RADIUS = 21;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function formatShortDate(dateKey: string): string {
  try {
    return format(parseISO(dateKey), 'MMM d');
  } catch {
    return dateKey;
  }
}

function ChallengeCardInner({
  challenge,
  progress,
  todayKey,
  onToggleActive,
  onMarkDay,
}: ChallengeCardProps) {
  const [gridOpen, setGridOpen] = useState(false);

  const metrics = useMemo(() => {
    const doneSet = new Set(progress.completedDates);
    const jokerSet = new Set(progress.jokerUsedDates);
    const doneCount = progress.completedDates.length;
    const jokersUsed = progress.jokerUsedDates.length;
    const jokersLeft = Math.max(challenge.maxJokers - jokersUsed, 0);
    const isFinished = progress.finished || doneCount >= challenge.durationDays;
    const pct = Math.min(
      Math.round((doneCount / Math.max(challenge.durationDays, 1)) * 100),
      100
    );

    const todayStatus: 'done' | 'joker' | 'empty' = doneSet.has(todayKey)
      ? 'done'
      : jokerSet.has(todayKey)
        ? 'joker'
        : 'empty';

    const anchorDate = progress.startDate ?? todayKey;
    const dayTiles: {
      index: number;
      dateKey: string;
      displayDate: string;
      status: 'done' | 'joker' | 'empty';
      isToday: boolean;
    }[] = [];

    let currentStreak = 0;
    let parsedAnchor: Date;
    try {
      parsedAnchor = parseISO(anchorDate);
    } catch {
      parsedAnchor = parseISO(todayKey);
    }

    for (let i = 0; i < challenge.durationDays; i += 1) {
      const d = addDays(parsedAnchor, i);
      const dateKey = format(d, 'yyyy-MM-dd');
      const status: 'done' | 'joker' | 'empty' = doneSet.has(dateKey)
        ? 'done'
        : jokerSet.has(dateKey)
          ? 'joker'
          : 'empty';

      if (dateKey <= todayKey) {
        if (status === 'done') {
          currentStreak += 1;
        } else if (status === 'empty') {
          currentStreak = 0;
        }
        // 'joker' freezes the streak (neither increments nor resets).
      }

      dayTiles.push({
        index: i + 1,
        dateKey,
        displayDate: format(d, 'MMM d'),
        status,
        isToday: dateKey === todayKey,
      });
    }

    return {
      doneCount,
      jokersUsed,
      jokersLeft,
      isFinished,
      pct,
      todayStatus,
      currentStreak,
      anchorDate,
      dayTiles,
    };
  }, [challenge.durationDays, challenge.maxJokers, progress, todayKey]);

  const diffStyle = DIFFICULTY_STYLES[challenge.difficulty];
  const strokeOffset =
    RING_CIRCUMFERENCE - (metrics.pct / 100) * RING_CIRCUMFERENCE;

  const handleToggleTodayDone = () => {
    const mode = metrics.todayStatus === 'done' ? 'clear' : 'done';
    onMarkDay(challenge.id, todayKey, mode);
  };

  const handleToggleTodayJoker = () => {
    if (metrics.todayStatus === 'joker') {
      onMarkDay(challenge.id, todayKey, 'clear');
      return;
    }
    if (metrics.jokersLeft <= 0) {
      return;
    }
    onMarkDay(challenge.id, todayKey, 'joker');
  };

  const handleCycleDayTile = (
    dateKey: string,
    status: 'done' | 'joker' | 'empty'
  ) => {
    if (status === 'empty') {
      onMarkDay(challenge.id, dateKey, 'done');
      return;
    }
    if (status === 'done') {
      if (metrics.jokersLeft > 0) {
        onMarkDay(challenge.id, dateKey, 'joker');
      } else {
        onMarkDay(challenge.id, dateKey, 'clear');
      }
      return;
    }
    onMarkDay(challenge.id, dateKey, 'clear');
  };

  const jokerDisabled =
    metrics.jokersLeft <= 0 && metrics.todayStatus !== 'joker';

  return (
    <GlassCard
      padding="md"
      glow={progress.active || metrics.isFinished}
      className="h-full"
    >
      <div className="flex h-full flex-col justify-between gap-4">
        {/* Top Header Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
              style={
                progress.active || metrics.isFinished
                  ? {
                      backgroundColor: 'var(--accent-glow)',
                      color: 'var(--accent-hex)',
                      border: '1px solid var(--accent-hex)',
                    }
                  : {
                      backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                      color: 'var(--text-muted)',
                      border:
                        '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                    }
              }
            >
              <ChallengeIcon name={challenge.iconName} className="h-5 w-5" />
            </div>

            <div className="min-w-0 space-y-0.5">
              <p className="text-[11px] font-medium text-[var(--text-muted)]">
                {challenge.category}
              </p>
              <h3 className="text-sm font-semibold tracking-tight text-[var(--text-primary)] sm:text-base">
                {challenge.title}
              </h3>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                {challenge.description}
              </p>
            </div>
          </div>

          {/* SVG Circular Progress Ring */}
          <div className="relative h-[52px] w-[52px] shrink-0">
            <svg viewBox="0 0 52 52" className="h-full w-full -rotate-90">
              <circle
                cx="26"
                cy="26"
                r={RING_RADIUS}
                fill="none"
                stroke="rgba(var(--glass-border-base), 0.16)"
                strokeWidth="4"
              />
              <motion.circle
                cx="26"
                cy="26"
                r={RING_RADIUS}
                fill="none"
                stroke={metrics.isFinished ? '#34D399' : 'var(--accent-hex)'}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                initial={{ strokeDashoffset: RING_CIRCUMFERENCE }}
                animate={{ strokeDashoffset: strokeOffset }}
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              />
            </svg>
            <div className="tabular-nums-strict pointer-events-none absolute inset-0 flex items-center justify-center text-[10px] font-bold text-[var(--text-primary)]">
              {metrics.doneCount}/{challenge.durationDays}
            </div>
          </div>
        </div>

        {/* Badges Row */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="tabular-nums-strict rounded-full px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)]"
            style={{
              backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
              border:
                '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))',
            }}
          >
            {challenge.durationDays}d
          </span>

          <span
            className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
            style={{
              backgroundColor: diffStyle.bg,
              border: `1px solid ${diffStyle.border}`,
              color: diffStyle.color,
            }}
          >
            {challenge.difficulty}
          </span>

          <span
            className="tabular-nums-strict inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium"
            style={{
              backgroundColor: 'rgba(56, 189, 248, 0.12)',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              color: '#7DD3FC',
            }}
          >
            <Snowflake className="h-3 w-3" />
            {metrics.jokersLeft}/{challenge.maxJokers} jokers left
          </span>

          <span
            className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
            style={
              metrics.isFinished
                ? {
                    backgroundColor: 'rgba(52, 211, 153, 0.16)',
                    border: '1px solid rgba(52, 211, 153, 0.38)',
                    color: '#34D399',
                  }
                : progress.active
                  ? {
                      backgroundColor: 'var(--accent-glow)',
                      border: '1px solid var(--accent-hex)',
                      color: 'var(--text-primary)',
                    }
                  : {
                      backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
                      border:
                        '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.8))',
                      color: 'var(--text-muted)',
                    }
            }
          >
            {metrics.isFinished
              ? 'Completed'
              : progress.active
                ? 'Active'
                : 'Available'}
          </span>

          {progress.active && metrics.currentStreak > 0 && (
            <span
              className="tabular-nums-strict rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.09)',
                color: 'var(--accent-hex)',
              }}
            >
              {metrics.currentStreak}d run
            </span>
          )}
        </div>

        {/* Controls Row */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 pt-2.5"
          style={{
            borderTop: '1px solid rgba(var(--glass-border-base), 0.08)',
          }}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {!progress.active && !metrics.isFinished ? (
              <button
                type="button"
                onClick={() => onToggleActive(challenge.id)}
                className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: 'var(--accent-hex)',
                  boxShadow: '0 6px 18px -6px var(--accent-glow)',
                }}
              >
                <Play className="h-3.5 w-3.5" />
                Start challenge
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleToggleTodayDone}
                  aria-pressed={metrics.todayStatus === 'done'}
                  className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90"
                  style={
                    metrics.todayStatus === 'done'
                      ? {
                          backgroundColor: 'var(--accent-hex)',
                          color: '#0f172a',
                        }
                      : {
                          backgroundColor:
                            'rgba(var(--glass-border-base), 0.09)',
                          border:
                            '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                          color: 'var(--text-primary)',
                        }
                  }
                >
                  <Check className="h-3.5 w-3.5" />
                  Done today
                </button>

                <button
                  type="button"
                  onClick={handleToggleTodayJoker}
                  disabled={jokerDisabled}
                  aria-pressed={metrics.todayStatus === 'joker'}
                  title={
                    jokerDisabled
                      ? 'No jokers remaining'
                      : 'Freeze today without breaking streak'
                  }
                  className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                  style={
                    metrics.todayStatus === 'joker'
                      ? {
                          backgroundColor: 'rgba(56, 189, 248, 0.24)',
                          border: '1px solid #38BDF8',
                          color: '#E0F2FE',
                        }
                      : {
                          backgroundColor:
                            'rgba(var(--glass-border-base), 0.06)',
                          border:
                            '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.9))',
                          color: 'var(--text-muted)',
                        }
                  }
                >
                  <Snowflake className="h-3.5 w-3.5" />
                  Use joker
                </button>

                {progress.active && (
                  <button
                    type="button"
                    onClick={() => onToggleActive(challenge.id)}
                    className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                    style={{
                      backgroundColor: 'rgba(var(--glass-border-base), 0.04)',
                    }}
                  >
                    <Pause className="h-3 w-3" />
                    Pause
                  </button>
                )}
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setGridOpen((prev) => !prev)}
            aria-expanded={gridOpen}
            className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
            style={{
              backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
            }}
          >
            <span>Day grid</span>
            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 transition-transform duration-200',
                gridOpen && 'rotate-180'
              )}
            />
          </button>
        </div>

        {/* Expandable Day-by-Day Sprint Grid */}
        <AnimatePresence initial={false}>
          {gridOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="overflow-hidden"
            >
              <div
                className="space-y-2.5 rounded-2xl p-3"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.04)',
                  border:
                    '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.8))',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                  <span className="font-medium text-[var(--text-primary)]">
                    Starts {formatShortDate(metrics.anchorDate)}
                  </span>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1">
                      <span
                        className="h-2 w-2 rounded-sm"
                        style={{ backgroundColor: 'var(--accent-hex)' }}
                      />
                      Done
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span
                        className="h-2 w-2 rounded-sm"
                        style={{ backgroundColor: '#38BDF8' }}
                      />
                      Joker
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span
                        className="h-2 w-2 rounded-sm border"
                        style={{
                          borderColor:
                            'rgba(var(--glass-border-base), 0.3)',
                        }}
                      />
                      Empty
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span
                        className="h-2 w-2 rounded-sm ring-1 ring-[var(--accent-hex)]"
                      />
                      Today
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-7">
                  {metrics.dayTiles.map((tile) => (
                    <button
                      key={tile.dateKey}
                      type="button"
                      onClick={() =>
                        handleCycleDayTile(tile.dateKey, tile.status)
                      }
                      aria-label={`Day ${tile.index}, ${tile.displayDate} — ${tile.status}. Click to cycle.`}
                      title={`Day ${tile.index} · ${tile.displayDate} — ${tile.status} (click to cycle)`}
                      className={cn(
                        'tabular-nums-strict flex h-8 w-full items-center justify-center rounded-lg text-[11px] font-semibold transition-transform hover:scale-105 focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-hex)]',
                        tile.isToday && 'ring-2 ring-[var(--accent-hex)]'
                      )}
                      style={
                        tile.status === 'done'
                          ? {
                              backgroundColor: 'var(--accent-hex)',
                              color: '#0f172a',
                            }
                          : tile.status === 'joker'
                            ? {
                                backgroundColor: 'rgba(56, 189, 248, 0.24)',
                                border: '1px solid #38BDF8',
                                color: '#7DD3FC',
                              }
                            : {
                                backgroundColor:
                                  'rgba(var(--glass-border-base), 0.06)',
                                border:
                                  '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                                color: 'var(--text-muted)',
                              }
                      }
                    >
                      {tile.status === 'done' ? (
                        <Check className="h-3.5 w-3.5 stroke-[2.6]" />
                      ) : tile.status === 'joker' ? (
                        <Snowflake className="h-3.5 w-3.5" />
                      ) : (
                        tile.index
                      )}
                    </button>
                  ))}
                </div>

                <p className="text-[10px] text-[var(--text-muted)]">
                  Click any day tile to cycle: Done → Joker → Clear
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </GlassCard>
  );
}

export const ChallengeCard = memo(ChallengeCardInner);

export default ChallengeCard;
