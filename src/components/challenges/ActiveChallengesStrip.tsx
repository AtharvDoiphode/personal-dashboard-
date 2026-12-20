'use client';

import { Check, Snowflake } from 'lucide-react';
import { ChallengeIcon } from '@/components/challenges/ChallengeIcon';
import { GlassCard } from '@/components/ui/GlassCard';
import type {
  ChallengeDefinition,
  ChallengeProgress,
} from '@/types/dashboard';

export interface ActiveChallengesStripProps {
  activeItems: ReadonlyArray<{
    challenge: ChallengeDefinition;
    progress: ChallengeProgress;
  }>;
  todayKey: string;
  onMarkDay: (
    challengeId: string,
    date: string,
    mode: 'done' | 'joker' | 'clear'
  ) => void;
}

export function ActiveChallengesStrip({
  activeItems,
  todayKey,
  onMarkDay,
}: ActiveChallengesStripProps) {
  return (
    <GlassCard glow padding="md">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
            Active Today Check-In
          </h2>
          <span className="tabular-nums-strict text-xs text-[var(--text-muted)]">
            {activeItems.length} active sprint
            {activeItems.length === 1 ? '' : 's'}
          </span>
        </div>

        {activeItems.length === 0 ? (
          <div
            className="rounded-2xl px-4 py-3 text-xs leading-relaxed text-[var(--text-muted)]"
            style={{
              backgroundColor: 'rgba(var(--glass-border-base), 0.04)',
              border:
                '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.8))',
            }}
          >
            No active sprints right now. Start 1–3 focused challenges below to
            build unstoppable momentum.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {activeItems.map(({ challenge, progress }) => {
              const doneCount = progress.completedDates.length;
              const jokersLeft = Math.max(
                challenge.maxJokers - progress.jokerUsedDates.length,
                0
              );
              const isDoneToday = progress.completedDates.includes(todayKey);
              const isJokerToday = progress.jokerUsedDates.includes(todayKey);
              const pct = Math.min(
                Math.round(
                  (doneCount / Math.max(challenge.durationDays, 1)) * 100
                ),
                100
              );
              const jokerDisabled = jokersLeft <= 0 && !isJokerToday;

              return (
                <div
                  key={challenge.id}
                  className="flex flex-col justify-between gap-2.5 rounded-2xl p-3"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
                    border:
                      '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.9))',
                  }}
                >
                  <div className="flex items-start gap-2.5">
                    <div
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: 'var(--accent-glow)',
                        color: 'var(--accent-hex)',
                      }}
                    >
                      <ChallengeIcon
                        name={challenge.iconName}
                        className="h-4 w-4"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                        {challenge.title}
                      </p>
                      <p className="tabular-nums-strict mt-0.5 text-[11px] text-[var(--text-muted)]">
                        {doneCount}/{challenge.durationDays}d · {jokersLeft}{' '}
                        joker{jokersLeft === 1 ? '' : 's'}
                      </p>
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

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onMarkDay(
                          challenge.id,
                          todayKey,
                          isDoneToday ? 'clear' : 'done'
                        )
                      }
                      aria-pressed={isDoneToday}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition-opacity hover:opacity-90"
                      style={
                        isDoneToday
                          ? {
                              backgroundColor: 'var(--accent-hex)',
                              color: '#0f172a',
                            }
                          : {
                              backgroundColor:
                                'rgba(var(--glass-border-base), 0.09)',
                              color: 'var(--text-primary)',
                            }
                      }
                    >
                      <Check className="h-3 w-3" />
                      {isDoneToday ? 'Done' : 'Done'}
                    </button>

                    <button
                      type="button"
                      disabled={jokerDisabled}
                      onClick={() => {
                        if (isJokerToday) {
                          onMarkDay(challenge.id, todayKey, 'clear');
                        } else if (jokersLeft > 0) {
                          onMarkDay(challenge.id, todayKey, 'joker');
                        }
                      }}
                      aria-pressed={isJokerToday}
                      title={
                        jokerDisabled
                          ? 'No jokers remaining'
                          : 'Freeze streak for today'
                      }
                      className="inline-flex items-center justify-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-medium transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                      style={
                        isJokerToday
                          ? {
                              backgroundColor: 'rgba(56, 189, 248, 0.24)',
                              border: '1px solid #38BDF8',
                              color: '#E0F2FE',
                            }
                          : {
                              backgroundColor:
                                'rgba(var(--glass-border-base), 0.06)',
                              color: 'var(--text-muted)',
                            }
                      }
                    >
                      <Snowflake className="h-3 w-3" />
                      Joker
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </GlassCard>
  );
}

export default ActiveChallengesStrip;
