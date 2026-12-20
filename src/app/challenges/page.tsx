'use client';

import { useCallback, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Flame,
  RotateCcw,
  SearchX,
  Snowflake,
  Trophy,
} from 'lucide-react';
import { ActiveChallengesStrip } from '@/components/challenges/ActiveChallengesStrip';
import { ChallengeCard } from '@/components/challenges/ChallengeCard';
import { GlassCard } from '@/components/ui/GlassCard';
import { ProgressPill } from '@/components/ui/ProgressPill';
import { useDashboard } from '@/context/DashboardContext';
import { CHALLENGES_DATA } from '@/data/challengesData';
import type {
  ChallengeDefinition,
  ChallengeDifficulty,
  ChallengeProgress,
} from '@/types/dashboard';

type StatusFilter = 'ALL' | 'ACTIVE' | 'AVAILABLE' | 'COMPLETED';

const COACH_CATEGORIES: ReadonlyArray<ChallengeDefinition['category']> = [
  'DSA Coach',
  'CS & SQL Coach',
  'LLD & System Coach',
  'Consistency Coach',
];

const COACH_TAGLINES: Record<ChallengeDefinition['category'], string> = {
  'DSA Coach': 'Daily problem volume, core patterns & DP consistency.',
  'CS & SQL Coach': 'Queries, core CS recall aloud, and HLD trade-off cards.',
  'LLD & System Coach':
    'Runnable machine coding builds, AWS sprints & mock loops.',
  'Consistency Coach': 'Mistake retention & distraction-free deep work habits.',
};

const DEFAULT_PROGRESS_MAP: Record<string, ChallengeProgress> =
  Object.fromEntries(
    CHALLENGES_DATA.map((c) => [
      c.id,
      {
        challengeId: c.id,
        active: false,
        completedDates: [],
        jokerUsedDates: [],
        finished: false,
      },
    ])
  );

function ChallengesSkeleton() {
  return (
    <div className="space-y-5">
      <div className="glass-panel h-[170px] animate-pulse rounded-[24px]" />
      <div className="glass-panel h-[156px] animate-pulse rounded-[24px]" />
      <div className="glass-panel h-[112px] animate-pulse rounded-[24px]" />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="glass-panel h-[210px] animate-pulse rounded-[24px]"
          />
        ))}
      </div>
    </div>
  );
}

export default function ChallengesPage() {
  const { state, hydrated, todayKey, toggleChallengeActive, markChallengeDay } =
    useDashboard();

  const [categoryFilter, setCategoryFilter] = useState<
    ChallengeDefinition['category'] | 'ALL'
  >('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [difficultyFilter, setDifficultyFilter] = useState<
    ChallengeDifficulty | 'ALL'
  >('ALL');

  const summary = useMemo(() => {
    let activeCount = 0;
    let finishedCount = 0;
    let totalCompletedDays = 0;
    let totalJokersUsed = 0;
    let checkedTodayCount = 0;

    const activeItems: {
      challenge: ChallengeDefinition;
      progress: ChallengeProgress;
    }[] = [];

    const categoryCounts: Record<ChallengeDefinition['category'], number> = {
      'DSA Coach': 0,
      'CS & SQL Coach': 0,
      'LLD & System Coach': 0,
      'Consistency Coach': 0,
    };

    for (const challenge of CHALLENGES_DATA) {
      categoryCounts[challenge.category] += 1;
      const progress =
        state.challenges[challenge.id] ?? DEFAULT_PROGRESS_MAP[challenge.id];
      const doneCount = progress.completedDates.length;
      const isFinished = progress.finished || doneCount >= challenge.durationDays;

      totalCompletedDays += doneCount;
      totalJokersUsed += progress.jokerUsedDates.length;

      if (isFinished) {
        finishedCount += 1;
      }

      if (progress.active && !isFinished) {
        activeCount += 1;
        activeItems.push({ challenge, progress });
        if (
          progress.completedDates.includes(todayKey) ||
          progress.jokerUsedDates.includes(todayKey)
        ) {
          checkedTodayCount += 1;
        }
      }
    }

    const completedPct = Math.round(
      (finishedCount / Math.max(CHALLENGES_DATA.length, 1)) * 100
    );

    return {
      activeCount,
      finishedCount,
      totalCompletedDays,
      totalJokersUsed,
      checkedTodayCount,
      activeItems,
      categoryCounts,
      completedPct,
    };
  }, [state.challenges, todayKey]);

  const hasActiveFilter =
    categoryFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    difficultyFilter !== 'ALL';

  const filteredChallenges = useMemo(() => {
    const list: ChallengeDefinition[] = [];

    for (const challenge of CHALLENGES_DATA) {
      if (categoryFilter !== 'ALL' && challenge.category !== categoryFilter) {
        continue;
      }
      if (
        difficultyFilter !== 'ALL' &&
        challenge.difficulty !== difficultyFilter
      ) {
        continue;
      }

      const progress =
        state.challenges[challenge.id] ?? DEFAULT_PROGRESS_MAP[challenge.id];
      const isFinished =
        progress.finished ||
        progress.completedDates.length >= challenge.durationDays;

      if (statusFilter === 'ACTIVE' && !(progress.active && !isFinished)) {
        continue;
      }
      if (statusFilter === 'COMPLETED' && !isFinished) {
        continue;
      }
      if (statusFilter === 'AVAILABLE' && (progress.active || isFinished)) {
        continue;
      }

      list.push(challenge);
    }

    return list;
  }, [categoryFilter, difficultyFilter, state.challenges, statusFilter]);

  const groupedByCoach = useMemo(() => {
    const groups: {
      category: ChallengeDefinition['category'];
      items: ChallengeDefinition[];
    }[] = [];

    for (const category of COACH_CATEGORIES) {
      const items = filteredChallenges.filter((c) => c.category === category);
      if (items.length > 0) {
        groups.push({ category, items });
      }
    }

    return groups;
  }, [filteredChallenges]);

  const handleResetFilters = useCallback(() => {
    setCategoryFilter('ALL');
    setStatusFilter('ALL');
    setDifficultyFilter('ALL');
  }, []);

  if (!hydrated) {
    return <ChallengesSkeleton />;
  }

  const allCheckedToday =
    summary.activeCount > 0 && summary.checkedTodayCount === summary.activeCount;

  return (
    <div className="space-y-5">
      {/* Hero Header Card */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <GlassCard glow padding="lg">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-1.5">
              <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                Challenges
              </h1>
              <p className="text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                5 to 30 days. A missed day uses a joker, never a reset.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <ProgressPill
                label="Active Sprints"
                value={String(summary.activeCount)}
                icon={<Flame className="h-3.5 w-3.5" />}
              />
              <ProgressPill
                label="Today Checked"
                value={`${summary.checkedTodayCount}/${summary.activeCount}`}
                icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                accent={allCheckedToday}
              />
              <ProgressPill
                label="Days Logged"
                value={String(summary.totalCompletedDays)}
              />
              <ProgressPill
                label="Jokers Used"
                value={String(summary.totalJokersUsed)}
                icon={<Snowflake className="h-3.5 w-3.5" />}
              />
              <ProgressPill
                label="Completed"
                value={`${summary.finishedCount}/${CHALLENGES_DATA.length}`}
                percent={summary.completedPct}
                icon={<Trophy className="h-3.5 w-3.5" />}
              />
            </div>
          </div>
        </GlassCard>
      </motion.section>

      {/* Active Challenges Spotlight Strip */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, delay: 0.05, ease: 'easeOut' }}
      >
        <ActiveChallengesStrip
          activeItems={summary.activeItems}
          todayKey={todayKey}
          onMarkDay={markChallengeDay}
        />
      </motion.section>

      {/* Filter Toolbar */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.34, delay: 0.08, ease: 'easeOut' }}
      >
        <GlassCard padding="md">
          <div className="space-y-3">
            {/* Row 1: Category Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCategoryFilter('ALL')}
                aria-pressed={categoryFilter === 'ALL'}
                className="tabular-nums-strict rounded-full px-3 py-1 text-xs font-medium transition-colors"
                style={{
                  backgroundColor:
                    categoryFilter === 'ALL'
                      ? 'var(--accent-glow)'
                      : 'rgba(var(--glass-border-base), 0.05)',
                  border: `1px solid ${
                    categoryFilter === 'ALL'
                      ? 'var(--accent-hex)'
                      : 'rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))'
                  }`,
                  color:
                    categoryFilter === 'ALL'
                      ? 'var(--text-primary)'
                      : 'var(--text-muted)',
                }}
              >
                All ({CHALLENGES_DATA.length})
              </button>

              {COACH_CATEGORIES.map((category) => {
                const active = categoryFilter === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setCategoryFilter(category)}
                    aria-pressed={active}
                    className="tabular-nums-strict rounded-full px-3 py-1 text-xs font-medium transition-colors"
                    style={{
                      backgroundColor: active
                        ? 'var(--accent-glow)'
                        : 'rgba(var(--glass-border-base), 0.05)',
                      border: `1px solid ${
                        active
                          ? 'var(--accent-hex)'
                          : 'rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))'
                      }`,
                      color: active
                        ? 'var(--text-primary)'
                        : 'var(--text-muted)',
                    }}
                  >
                    {category} ({summary.categoryCounts[category]})
                  </button>
                );
              })}
            </div>

            {/* Row 2: Status + Difficulty + Count + Reset */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex flex-wrap items-center gap-1">
                  {(
                    [
                      { value: 'ALL', label: 'All' },
                      { value: 'ACTIVE', label: 'Active' },
                      { value: 'AVAILABLE', label: 'Available' },
                      { value: 'COMPLETED', label: 'Completed' },
                    ] as const
                  ).map((opt) => {
                    const active = statusFilter === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setStatusFilter(opt.value)}
                        aria-pressed={active}
                        className="rounded-full px-2.5 py-1 text-xs font-medium transition-colors"
                        style={{
                          backgroundColor: active
                            ? 'var(--accent-glow)'
                            : 'rgba(var(--glass-border-base), 0.05)',
                          border: `1px solid ${
                            active
                              ? 'var(--accent-hex)'
                              : 'rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))'
                          }`,
                          color: active
                            ? 'var(--text-primary)'
                            : 'var(--text-muted)',
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <span
                  aria-hidden="true"
                  className="hidden h-4 w-px sm:inline-block"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.16)',
                  }}
                />

                <div className="flex flex-wrap items-center gap-1">
                  {(['ALL', 'Easy', 'Steady', 'Bold'] as const).map((diff) => {
                    const active = difficultyFilter === diff;
                    return (
                      <button
                        key={diff}
                        type="button"
                        onClick={() => setDifficultyFilter(diff)}
                        aria-pressed={active}
                        className="rounded-full px-2.5 py-1 text-xs font-medium transition-colors"
                        style={{
                          backgroundColor: active
                            ? 'var(--accent-glow)'
                            : 'rgba(var(--glass-border-base), 0.05)',
                          border: `1px solid ${
                            active
                              ? 'var(--accent-hex)'
                              : 'rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))'
                          }`,
                          color: active
                            ? 'var(--text-primary)'
                            : 'var(--text-muted)',
                        }}
                      >
                        {diff === 'ALL' ? 'All Diff' : diff}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className="tabular-nums-strict rounded-full px-3 py-1 text-xs font-medium text-[var(--text-muted)]"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
                  }}
                >
                  {filteredChallenges.length} of {CHALLENGES_DATA.length}
                </span>

                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] transition-opacity hover:opacity-85"
                    style={{
                      backgroundColor: 'rgba(var(--glass-border-base), 0.1)',
                    }}
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset filters
                  </button>
                )}
              </div>
            </div>
          </div>
        </GlassCard>
      </motion.section>

      {/* Challenge Catalog */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, delay: 0.12, ease: 'easeOut' }}
      >
        {filteredChallenges.length === 0 ? (
          <GlassCard padding="lg" className="text-center">
            <div className="mx-auto flex max-w-sm flex-col items-center gap-3 py-4">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-2xl text-[var(--text-muted)]"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                }}
              >
                <SearchX className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                No challenges match your current filters.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-slate-950 transition-opacity hover:opacity-90"
                style={{ backgroundColor: 'var(--accent-hex)' }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset filters
              </button>
            </div>
          </GlassCard>
        ) : categoryFilter === 'ALL' ? (
          <div className="space-y-6">
            {groupedByCoach.map((group) => (
              <div key={group.category} className="space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)] sm:text-base">
                      {group.category}
                    </h2>
                    <span
                      className="tabular-nums-strict rounded-full px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]"
                      style={{
                        backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                      }}
                    >
                      {group.items.length}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {COACH_TAGLINES[group.category]}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                  {group.items.map((challenge) => (
                    <ChallengeCard
                      key={challenge.id}
                      challenge={challenge}
                      progress={
                        state.challenges[challenge.id] ??
                        DEFAULT_PROGRESS_MAP[challenge.id]
                      }
                      todayKey={todayKey}
                      onToggleActive={toggleChallengeActive}
                      onMarkDay={markChallengeDay}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {filteredChallenges.map((challenge) => (
              <ChallengeCard
                key={challenge.id}
                challenge={challenge}
                progress={
                  state.challenges[challenge.id] ??
                  DEFAULT_PROGRESS_MAP[challenge.id]
                }
                todayKey={todayKey}
                onToggleActive={toggleChallengeActive}
                onMarkDay={markChallengeDay}
              />
            ))}
          </div>
        )}
      </motion.section>

      {/* Joker Rule Footer Callout */}
      <footer
        className="rounded-2xl px-4 py-3 text-center text-xs leading-relaxed text-[var(--text-muted)]"
        style={{
          backgroundColor: 'rgba(var(--glass-border-base), 0.04)',
          border:
            '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.75))',
        }}
      >
        <strong className="text-[var(--text-primary)]">Joker Rule:</strong> One
        rough day shouldn&apos;t break a 26-day prep run. Spend a joker to
        freeze your streak, recover, and resume the next morning.
      </footer>
    </div>
  );
}
