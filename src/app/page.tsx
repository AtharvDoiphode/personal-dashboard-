'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpenCheck,
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  RotateCcw,
  Target,
} from 'lucide-react';
import { DsaGlassTank } from '@/components/dashboard/DsaGlassTank';
import { QuickLogBox } from '@/components/dashboard/QuickLogBox';
import { SessionCard } from '@/components/dashboard/SessionCard';
import { StudyHoursGauge } from '@/components/dashboard/StudyHoursGauge';
import { WeeklyHabitCard } from '@/components/dashboard/WeeklyHabitCard';
import { GlassCard } from '@/components/ui/GlassCard';
import { ProgressPill } from '@/components/ui/ProgressPill';
import { useDashboard } from '@/context/DashboardContext';
import { CHALLENGES_DATA } from '@/data/challengesData';
import { STUDY_PLAN_DAYS } from '@/data/studyPlanData';
import { createEmptyDailyLog } from '@/lib/storage';
import { cn } from '@/lib/utils';
import type { ChallengeDefinition, ChallengeProgress } from '@/types/dashboard';

const CHALLENGE_DEF_MAP = new Map(CHALLENGES_DATA.map((c) => [c.id, c]));

const ROW_ANIMATION = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
};

function DashboardSkeleton() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="glass-panel h-[240px] animate-pulse rounded-[24px] lg:col-span-8" />
        <div className="glass-panel h-[240px] animate-pulse rounded-[24px] lg:col-span-4" />
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="space-y-2.5">
            <div className="h-10 w-24 animate-pulse rounded-xl bg-white/10" />
            <div className="glass-panel h-[420px] animate-pulse rounded-[24px]" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="glass-panel h-[220px] animate-pulse rounded-[24px]"
          />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  const {
    state,
    hydrated,
    todayKey,
    activeStudyDay,
    daysUntilStart,
    stats,
    adjustStudyHours,
    setStudyHours,
    addDsaProblem,
    removeLastDsaProblem,
    removeDsaProblem,
    toggleSessionBlock,
    toggleBonusCheck,
    toggleHabitDone,
    addQuickNote,
    deleteQuickNote,
    toggleMissResolved,
    markMissRevisited,
    setActiveDayOverride,
  } = useDashboard();

  const greeting = useMemo(() => {
    if (!hydrated) return 'Welcome back';
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, [hydrated]);

  const activeLog = useMemo(() => {
    return (
      state.dailyLogs[activeStudyDay.date] ??
      createEmptyDailyLog(activeStudyDay.date)
    );
  }, [state.dailyLogs, activeStudyDay.date]);

  const studyPct = Math.round(
    (activeLog.studyHours / Math.max(state.settings.dailyStudyGoalHours, 1)) *
      100
  );
  const dsaPct = Math.round(
    (activeLog.dsaProblems.length /
      Math.max(state.settings.dailyDsaGoal, 1)) *
      100
  );
  const completedCount = activeStudyDay.blocks.filter((b) =>
    activeLog.completedBlocks.includes(b.key)
  ).length;
  const blocksPct = Math.round(
    (completedCount / Math.max(activeStudyDay.blocks.length, 1)) * 100
  );

  const missQueue = useMemo(() => {
    const unresolved = state.missLog.filter((item) => !item.resolved);
    const due = unresolved.filter((item) => item.revisitDate <= todayKey);
    const source = due.length > 0 ? due : unresolved;
    return {
      isDue: due.length > 0,
      items: source.slice(0, 3),
    };
  }, [state.missLog, todayKey]);

  const activeChallenges = useMemo(() => {
    return Object.values(state.challenges)
      .filter((ch) => ch.active && !ch.finished)
      .map((progress) => {
        const def = CHALLENGE_DEF_MAP.get(progress.challengeId);
        return def ? { progress, def } : null;
      })
      .filter(
        (
          item
        ): item is {
          progress: ChallengeProgress;
          def: ChallengeDefinition;
        } => item !== null
      )
      .slice(0, 2);
  }, [state.challenges]);

  if (!hydrated) {
    return <DashboardSkeleton />;
  }

  const countdownValue = daysUntilStart > 0 ? `${daysUntilStart}d` : 'Live';

  const handlePrevDay = () => {
    if (activeStudyDay.day > 1) {
      setActiveDayOverride(activeStudyDay.day - 1);
    }
  };

  const handleNextDay = () => {
    if (activeStudyDay.day < STUDY_PLAN_DAYS.length) {
      setActiveDayOverride(activeStudyDay.day + 1);
    }
  };

  return (
    <div className="space-y-6">
      {/* HERO SECTION */}
      <motion.section
        {...ROW_ANIMATION}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="grid grid-cols-1 gap-5 lg:grid-cols-12"
      >
        {/* Left: Hero Greeting & 31-Day Sprint Strip */}
        <GlassCard glow padding="lg" className="lg:col-span-8">
          <div className="flex h-full flex-col justify-between gap-5">
            {/* Greeting + Day Switcher */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 space-y-1.5">
                <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                  {greeting}, {state.settings.userName}
                </h1>
                <p className="text-xs font-medium text-[var(--text-muted)] sm:text-sm">
                  Day {activeStudyDay.day} of 31 · {activeStudyDay.weekday},{' '}
                  {activeStudyDay.displayDate} · {activeStudyDay.phase}
                </p>
              </div>

              {/* Day Switcher Controls */}
              <div className="flex flex-wrap items-center gap-1.5">
                <div
                  className="inline-flex items-center rounded-full p-1"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.07)',
                    border:
                      '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                  }}
                >
                  <button
                    type="button"
                    onClick={handlePrevDay}
                    disabled={activeStudyDay.day <= 1}
                    aria-label="Previous study day"
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="tabular-nums-strict px-2.5 text-xs font-semibold text-[var(--text-primary)]">
                    Day {activeStudyDay.day}
                  </span>
                  <button
                    type="button"
                    onClick={handleNextDay}
                    disabled={activeStudyDay.day >= STUDY_PLAN_DAYS.length}
                    aria-label="Next study day"
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                {state.activeDayOverride !== null && (
                  <button
                    type="button"
                    onClick={() => setActiveDayOverride(null)}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-opacity hover:opacity-90"
                    style={{
                      backgroundColor: 'var(--accent-glow)',
                      border:
                        '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                    }}
                  >
                    <RotateCcw className="h-3 w-3" />
                    Today
                  </button>
                )}
              </div>
            </div>

            {/* Compact Progress Pills Row */}
            <div className="flex flex-wrap gap-2">
              <ProgressPill
                label="Jan 15"
                value={countdownValue}
                icon={<CalendarClock className="h-3.5 w-3.5" />}
                accent={daysUntilStart === 0}
              />
              <ProgressPill
                label="Syllabus"
                value={`${stats.overallPct}%`}
                percent={stats.overallPct}
                icon={<BookOpenCheck className="h-3.5 w-3.5" />}
              />
              <ProgressPill
                label="P0 Core"
                value={`${stats.p0Pct}%`}
                percent={stats.p0Pct}
              />
              <ProgressPill
                label="Miss Due"
                value={String(stats.dueMissCount)}
                icon={<Target className="h-3.5 w-3.5" />}
                accent={stats.dueMissCount > 0}
              />
            </div>

            {/* 31-Day Sprint Progress Strip */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                <span>31-day sprint map (Dec 21 → Jan 20)</span>
                <span className="tabular-nums-strict">
                  {activeStudyDay.milestone ?? activeStudyDay.phase}
                </span>
              </div>

              <div className="flex items-center gap-1 overflow-x-auto pb-1">
                {STUDY_PLAN_DAYS.map((dayItem) => {
                  const log = state.dailyLogs[dayItem.date];
                  const doneBlocks = log ? log.completedBlocks.length : 0;
                  const isActive = dayItem.day === activeStudyDay.day;
                  const isComplete = doneBlocks >= 4;
                  const isPartial =
                    doneBlocks > 0 ||
                    (log?.studyHours ?? 0) > 0 ||
                    (log?.dsaProblems.length ?? 0) > 0;

                  return (
                    <button
                      key={dayItem.day}
                      type="button"
                      onClick={() => setActiveDayOverride(dayItem.day)}
                      title={`Day ${dayItem.day} (${dayItem.displayDate}) — ${doneBlocks}/4 blocks`}
                      aria-label={`Inspect Day ${dayItem.day}, ${dayItem.displayDate}`}
                      className={cn(
                        'h-2.5 min-w-[10px] flex-1 rounded-full transition-all duration-200 hover:scale-y-125 focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-hex)]',
                        isActive && 'scale-y-125 ring-2 ring-[var(--accent-hex)]'
                      )}
                      style={{
                        backgroundColor: isComplete
                          ? 'var(--accent-hex)'
                          : isPartial
                            ? 'var(--accent-glow)'
                            : isActive
                              ? 'rgba(var(--glass-border-base), 0.36)'
                              : 'rgba(var(--glass-border-base), 0.12)',
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Right: Quick Daily Log */}
        <div className="lg:col-span-4">
          <QuickLogBox
            notes={activeLog.quickNotes}
            onAddNote={(text) => addQuickNote(activeStudyDay.date, text)}
            onDeleteNote={(noteId) =>
              deleteQuickNote(activeStudyDay.date, noteId)
            }
          />
        </div>
      </motion.section>

      {/* SIGNATURE 3-COLUMN BENTO WIDGETS ROW */}
      <motion.section
        {...ROW_ANIMATION}
        transition={{ duration: 0.38, delay: 0.06, ease: 'easeOut' }}
        className="grid grid-cols-1 gap-5 lg:grid-cols-3"
      >
        {/* Column 1: Study Hours Gauge */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between px-1.5">
            <span className="tabular-nums-strict text-4xl font-bold tracking-tight text-[var(--text-primary)]">
              {studyPct}%
            </span>
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Study Goal
            </span>
          </div>
          <div className="flex-1">
            <StudyHoursGauge
              date={activeStudyDay.date}
              hours={activeLog.studyHours}
              goalHours={state.settings.dailyStudyGoalHours}
              bonusChecked={activeLog.bonusChecked}
              completedCount={completedCount}
              onAdjust={(delta) => adjustStudyHours(activeStudyDay.date, delta)}
              onSetHours={(hours) => setStudyHours(activeStudyDay.date, hours)}
              onToggleBonus={() => toggleBonusCheck(activeStudyDay.date)}
            />
          </div>
        </div>

        {/* Column 2: DSA Glass Tank */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between px-1.5">
            <span className="tabular-nums-strict text-4xl font-bold tracking-tight text-[var(--text-primary)]">
              {dsaPct}%
            </span>
            <span className="text-xs font-medium text-[var(--text-muted)]">
              DSA Tank
            </span>
          </div>
          <div className="flex-1">
            <DsaGlassTank
              problems={activeLog.dsaProblems}
              goal={state.settings.dailyDsaGoal}
              language={state.settings.primaryLanguage}
              onAddProblem={(title, difficulty) =>
                addDsaProblem(activeStudyDay.date, title, difficulty)
              }
              onUndo={() => removeLastDsaProblem(activeStudyDay.date)}
              onRemoveProblem={(id) =>
                removeDsaProblem(activeStudyDay.date, id)
              }
            />
          </div>
        </div>

        {/* Column 3: Session Blocks */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between px-1.5">
            <span className="tabular-nums-strict text-4xl font-bold tracking-tight text-[var(--text-primary)]">
              {blocksPct}%
            </span>
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Session Blocks
            </span>
          </div>
          <div className="flex-1">
            <SessionCard
              studyDay={activeStudyDay}
              completedBlocks={activeLog.completedBlocks}
              onToggleBlock={(blockKey) =>
                toggleSessionBlock(activeStudyDay.date, blockKey)
              }
            />
          </div>
        </div>
      </motion.section>

      {/* LOWER BENTO ROW */}
      <motion.section
        {...ROW_ANIMATION}
        transition={{ duration: 0.4, delay: 0.12, ease: 'easeOut' }}
        className="grid grid-cols-1 gap-5 lg:grid-cols-3"
      >
        {/* Weekly Habit Card */}
        <WeeklyHabitCard
          habitLabel={state.settings.weeklyHabitLabel}
          targetDays={state.settings.weeklyHabitTargetDays}
          todayKey={todayKey}
          dailyLogs={state.dailyLogs}
          hydrated={hydrated}
          onToggleHabitDate={(date) => toggleHabitDone(date)}
        />

        {/* Miss Log Due Queue */}
        <GlassCard padding="md" className="flex h-full flex-col">
          <div className="flex h-full flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className="flex h-8 w-8 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: 'rgba(var(--glass-border-base), 0.09)',
                      color: 'var(--accent-hex)',
                    }}
                  >
                    <Target className="h-4 w-4" />
                  </div>
                  <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                    Miss Log Queue
                  </h2>
                </div>

                <span
                  className="tabular-nums-strict rounded-full px-2.5 py-1 text-[11px] font-medium"
                  style={{
                    backgroundColor: missQueue.isDue
                      ? 'var(--accent-glow)'
                      : 'rgba(var(--glass-border-base), 0.07)',
                    color: missQueue.isDue
                      ? 'var(--text-primary)'
                      : 'var(--text-muted)',
                  }}
                >
                  {missQueue.isDue
                    ? `${stats.dueMissCount} due`
                    : `${stats.unresolvedMissCount} open`}
                </span>
              </div>

              {missQueue.items.length === 0 ? (
                <div
                  className="flex min-h-[112px] items-center justify-center rounded-2xl p-4 text-center"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.04)',
                    border:
                      '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.75))',
                  }}
                >
                  <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                    No overdue problems. Add stuck questions to build your 2-day
                    loop.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {missQueue.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-2xl px-3 py-2"
                      style={{
                        backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
                        border:
                          '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.8))',
                      }}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                          {item.problemName}
                        </p>
                        <p className="truncate text-[10px] text-[var(--text-muted)]">
                          {item.pattern} · Revisit {item.revisitDate}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => toggleMissResolved(item.id)}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold text-slate-950 transition-opacity hover:opacity-90"
                          style={{ backgroundColor: 'var(--accent-hex)' }}
                        >
                          <Check className="h-2.5 w-2.5" />
                          Revised
                        </button>
                        <button
                          type="button"
                          onClick={() => markMissRevisited(item.id)}
                          className="tabular-nums-strict rounded-lg px-2 py-1 text-[10px] font-medium text-[var(--text-primary)] transition-opacity hover:opacity-85"
                          style={{
                            backgroundColor:
                              'rgba(var(--glass-border-base), 0.1)',
                          }}
                        >
                          +2d
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/miss-log"
              className="inline-flex items-center justify-center gap-1 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
            >
              <span>Open Miss Log</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </GlassCard>

        {/* Active Sprint Challenges */}
        <GlassCard glow padding="md" className="flex h-full flex-col">
          <div className="flex h-full flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className="flex h-8 w-8 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: 'rgba(var(--glass-border-base), 0.09)',
                      color: 'var(--accent-hex)',
                    }}
                  >
                    <Flame className="h-4 w-4" />
                  </div>
                  <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                    Active Challenges
                  </h2>
                </div>

                <span
                  className="tabular-nums-strict rounded-full px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)]"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.07)',
                  }}
                >
                  {stats.activeChallengesCount} active
                </span>
              </div>

              {activeChallenges.length === 0 ? (
                <div
                  className="flex min-h-[112px] items-center justify-center rounded-2xl p-4 text-center"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.04)',
                    border:
                      '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.75))',
                  }}
                >
                  <p className="text-xs text-[var(--text-muted)]">
                    No active sprint challenges yet. Activate one to track
                    streaks with jokers.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {activeChallenges.map(({ progress, def }) => {
                    const completed = progress.completedDates.length;
                    const jokersLeft = Math.max(
                      0,
                      def.maxJokers - progress.jokerUsedDates.length
                    );
                    const pct = Math.min(
                      100,
                      Math.round((completed / Math.max(def.durationDays, 1)) * 100)
                    );

                    return (
                      <div
                        key={def.id}
                        className="flex items-center gap-3 rounded-2xl p-2.5"
                        style={{
                          backgroundColor:
                            'rgba(var(--glass-border-base), 0.06)',
                          border:
                            '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))',
                        }}
                      >
                        {/* Mini Circular Streak Ring Badge */}
                        <div
                          className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
                          style={{
                            background: `conic-gradient(var(--accent-hex) ${pct}%, rgba(var(--glass-border-base), 0.14) ${pct}% 100%)`,
                          }}
                        >
                          <div
                            className="tabular-nums-strict flex h-9 w-9 items-center justify-center rounded-full text-[10px] font-bold text-[var(--text-primary)]"
                            style={{ backgroundColor: 'var(--bg-canvas)' }}
                          >
                            {completed}/{def.durationDays}
                          </div>
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                            {def.title}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                              style={{
                                backgroundColor: 'var(--accent-glow)',
                                color: 'var(--text-primary)',
                              }}
                            >
                              {jokersLeft} joker{jokersLeft === 1 ? '' : 's'}
                            </span>
                            <span className="text-[10px] text-[var(--text-muted)]">
                              {def.difficulty}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <Link
              href="/challenges"
              className="inline-flex items-center justify-center gap-1 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
            >
              <span>Manage challenges</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </GlassCard>
      </motion.section>
    </div>
  );
}
