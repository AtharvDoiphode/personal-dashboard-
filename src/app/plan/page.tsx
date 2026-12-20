'use client';

import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  CalendarCheck2,
  CalendarRange,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  Coffee,
  Flag,
  Moon,
  RotateCcw,
  SearchX,
} from 'lucide-react';
import { PlanProgressStrip } from '@/components/plan/PlanProgressStrip';
import {
  PlanToolbar,
  type PlanStatusFilter,
  type PlanViewMode,
} from '@/components/plan/PlanToolbar';
import { StudyDayCard } from '@/components/plan/StudyDayCard';
import { DailyTimetableCard } from '@/components/timetable/DailyTimetableCard';
import { GlassCard } from '@/components/ui/GlassCard';
import { ProgressPill } from '@/components/ui/ProgressPill';
import { useDashboard } from '@/context/DashboardContext';
import { STUDY_PLAN_DAYS } from '@/data/studyPlanData';
import { SDE_LEVELS } from '@/data/timetableData';
import { createEmptyDailyLog } from '@/lib/storage';
import type { DailyLogEntry, LevelNumber, StudyDay } from '@/types/dashboard';

type PlanTab = 'timetable' | 'sprint';

const TOTAL_DAYS = STUDY_PLAN_DAYS.length;
const TOTAL_BLOCKS = TOTAL_DAYS * 4;
const READINESS_DAY_CAP = 26;
const READINESS_TOTAL_BLOCKS = READINESS_DAY_CAP * 4;

const DEFAULT_LOGS_BY_DATE: Record<string, DailyLogEntry> = Object.fromEntries(
  STUDY_PLAN_DAYS.map((day) => [day.date, createEmptyDailyLog(day.date)])
);

function PlanSkeleton() {
  return (
    <div className="space-y-5">
      <div className="glass-panel h-[136px] animate-pulse rounded-[24px]" />
      <div className="h-10 w-64 animate-pulse rounded-full bg-white/10" />
      <div className="glass-panel h-[560px] animate-pulse rounded-[24px]" />
    </div>
  );
}

export default function PlanPage() {
  const router = useRouter();
  const {
    state,
    hydrated,
    todayKey,
    activeStudyDay,
    toggleSessionBlock,
    toggleTimetableSlot,
    adjustStudyHours,
    toggleBonusCheck,
    toggleHabitDone,
    setActiveDayOverride,
  } = useDashboard();

  const [activeTab, setActiveTab] = useState<PlanTab>('timetable');
  const [levelFilter, setLevelFilter] = useState<LevelNumber | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [phaseFilter, setPhaseFilter] = useState<StudyDay['phase'] | 'ALL'>(
    'ALL'
  );
  const [statusFilter, setStatusFilter] = useState<PlanStatusFilter>('ALL');
  const [viewMode, setViewMode] = useState<PlanViewMode>('detailed');

  const hasActiveFilter =
    levelFilter !== 'ALL' ||
    searchQuery.trim().length > 0 ||
    phaseFilter !== 'ALL' ||
    statusFilter !== 'ALL';

  const aggregates = useMemo(() => {
    let doneBlocks = 0;
    let completedDays = 0;
    let totalHours = 0;
    let readinessBlocksDone = 0;
    let totalDsaLogged = 0;

    const phaseCounts: Record<StudyDay['phase'], number> = {
      'Core Prep': 0,
      'Revision Blitz': 0,
      'Mock & Launch': 0,
      'Warm-Up Rounds': 0,
    };

    for (const dayItem of STUDY_PLAN_DAYS) {
      phaseCounts[dayItem.phase] += 1;
      const log = state.dailyLogs[dayItem.date];
      if (!log) continue;

      const dayBlocksDone = dayItem.blocks.filter((b) =>
        log.completedBlocks.includes(b.key)
      ).length;

      doneBlocks += dayBlocksDone;
      if (dayBlocksDone >= 4) {
        completedDays += 1;
      }
      if (dayItem.day <= READINESS_DAY_CAP) {
        readinessBlocksDone += dayBlocksDone;
      }
      totalHours += log.studyHours;
      totalDsaLogged += log.dsaProblems.length;
    }

    const blockPct =
      TOTAL_BLOCKS > 0 ? Math.round((doneBlocks / TOTAL_BLOCKS) * 100) : 0;
    const readinessPct = Math.round(
      (readinessBlocksDone / READINESS_TOTAL_BLOCKS) * 100
    );

    return {
      doneBlocks,
      blockPct,
      completedDays,
      totalHours,
      readinessBlocksDone,
      readinessPct,
      totalDsaLogged,
      phaseCounts,
    };
  }, [state.dailyLogs]);

  const filteredDays = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return STUDY_PLAN_DAYS.filter((dayItem) => {
      if (levelFilter !== 'ALL' && dayItem.level !== levelFilter) {
        return false;
      }
      if (phaseFilter !== 'ALL' && dayItem.phase !== phaseFilter) {
        return false;
      }

      const log = state.dailyLogs[dayItem.date];
      const blocksDone = log
        ? dayItem.blocks.filter((b) => log.completedBlocks.includes(b.key))
            .length
        : 0;

      if (statusFilter === 'REMAINING' && blocksDone !== 0) {
        return false;
      }
      if (statusFilter === 'PARTIAL' && (blocksDone === 0 || blocksDone >= 4)) {
        return false;
      }
      if (statusFilter === 'COMPLETED' && blocksDone < 4) {
        return false;
      }

      if (query.length > 0) {
        const blocksText = dayItem.blocks
          .map((b) => `${b.label} ${b.category} ${b.task}`)
          .join(' ');
        const haystack =
          `day ${dayItem.day} l${dayItem.level} ${dayItem.levelTitle} ${dayItem.weekday} ${dayItem.displayDate} ${dayItem.phase} ${dayItem.milestone ?? ''} ${blocksText}`.toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }

      return true;
    });
  }, [levelFilter, phaseFilter, searchQuery, state.dailyLogs, statusFilter]);

  const handleResetFilters = useCallback(() => {
    setLevelFilter('ALL');
    setSearchQuery('');
    setPhaseFilter('ALL');
    setStatusFilter('ALL');
  }, []);

  const scrollToDay = useCallback(
    (dayNumber: number) => {
      const isVisible = filteredDays.some((d) => d.day === dayNumber);
      if (!isVisible) {
        setLevelFilter('ALL');
        setSearchQuery('');
        setPhaseFilter('ALL');
        setStatusFilter('ALL');
      }

      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const el = document.getElementById(`plan-day-${dayNumber}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });
      });
    },
    [filteredDays]
  );

  const handleJumpActiveDay = useCallback(() => {
    scrollToDay(activeStudyDay.day);
  }, [activeStudyDay.day, scrollToDay]);

  const handleJumpNextIncomplete = useCallback(() => {
    const isIncomplete = (dayItem: StudyDay) => {
      const log = state.dailyLogs[dayItem.date];
      const count = log
        ? dayItem.blocks.filter((b) => log.completedBlocks.includes(b.key))
            .length
        : 0;
      return count < 4;
    };

    const nextAfterActive = STUDY_PLAN_DAYS.find(
      (d) => d.day >= activeStudyDay.day && isIncomplete(d)
    );
    const wrapped =
      nextAfterActive ?? STUDY_PLAN_DAYS.find((d) => isIncomplete(d));

    if (wrapped) {
      scrollToDay(wrapped.day);
    }
  }, [activeStudyDay.day, scrollToDay, state.dailyLogs]);

  const handleOpenOnToday = useCallback(
    (dayNumber: number) => {
      setActiveDayOverride(dayNumber);
      router.push('/');
    },
    [router, setActiveDayOverride]
  );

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

  if (!hydrated) {
    return <PlanSkeleton />;
  }

  const activeLog =
    state.dailyLogs[activeStudyDay.date] ??
    DEFAULT_LOGS_BY_DATE[activeStudyDay.date];

  return (
    <div className="space-y-5">
      {/* Compact Hero Header */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
      >
        <GlassCard glow padding="lg">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1.5">
              <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                Plan &amp; Timetable
              </h1>
              <p className="text-xs text-[var(--text-muted)] sm:text-sm">
                Dec 21, 2026 – Jan 20, 2027 · Synced with Today&apos;s Blocks
                A–D
              </p>
            </div>

            {/* 2-Tab Pill Toggle */}
            <div
              className="inline-flex w-fit items-center rounded-2xl p-1"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
                border:
                  '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.9))',
              }}
            >
              <button
                type="button"
                onClick={() => setActiveTab('timetable')}
                aria-pressed={activeTab === 'timetable'}
                className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor:
                    activeTab === 'timetable'
                      ? 'var(--accent-glow)'
                      : 'transparent',
                  color:
                    activeTab === 'timetable'
                      ? 'var(--text-primary)'
                      : 'var(--text-muted)',
                }}
              >
                <Clock className="h-3.5 w-3.5" />
                Daily Timetable (10–7)
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('sprint')}
                aria-pressed={activeTab === 'sprint'}
                className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor:
                    activeTab === 'sprint'
                      ? 'var(--accent-glow)'
                      : 'transparent',
                  color:
                    activeTab === 'sprint'
                      ? 'var(--text-primary)'
                      : 'var(--text-muted)',
                }}
              >
                <CalendarRange className="h-3.5 w-3.5" />
                31-Day Sprint
              </button>
            </div>
          </div>
        </GlassCard>
      </motion.section>

      {activeTab === 'timetable' ? (
        /* TAB 1: Daily Timetable (9:00 AM – 7:00 PM) */
        <motion.section
          key="timetable-tab"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="space-y-4"
        >
          {/* Day Switcher + Breakdown Pills */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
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
                  aria-label="Previous day"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="tabular-nums-strict px-3 text-xs font-semibold text-[var(--text-primary)]">
                  Day {activeStudyDay.day} · {activeStudyDay.weekday},{' '}
                  {activeStudyDay.displayDate}
                </span>
                <button
                  type="button"
                  onClick={handleNextDay}
                  disabled={activeStudyDay.day >= STUDY_PLAN_DAYS.length}
                  aria-label="Next day"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] disabled:opacity-35"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {state.activeDayOverride !== null && (
                <button
                  type="button"
                  onClick={() => setActiveDayOverride(null)}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:opacity-90"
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

            <div className="flex flex-wrap gap-2">
              <ProgressPill
                label="Study + Rev"
                value="7h 15m"
                icon={<Clock className="h-3.5 w-3.5" />}
                accent
              />
              <ProgressPill label="Kickoff/Log" value="30m" />
              <ProgressPill
                label="Breaks"
                value="1h 15m"
                icon={<Coffee className="h-3.5 w-3.5" />}
              />
              <ProgressPill
                label="Hard Stop"
                value="7:00 PM"
                icon={<Moon className="h-3.5 w-3.5" />}
              />
            </div>
          </div>

          <DailyTimetableCard
            studyDay={activeStudyDay}
            log={activeLog}
            isToday={activeStudyDay.date === todayKey}
            hydrated={hydrated}
            onToggleSlot={toggleTimetableSlot}
          />
        </motion.section>
      ) : (
        /* TAB 2: Full 31-Day Sprint Overview */
        <motion.div
          key="sprint-tab"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="space-y-5"
        >
          <GlassCard padding="lg">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <ProgressPill
                  label="Blocks Done"
                  value={`${aggregates.doneBlocks}/${TOTAL_BLOCKS}`}
                  percent={aggregates.blockPct}
                  icon={<CalendarCheck2 className="h-3.5 w-3.5" />}
                  accent
                />
                <ProgressPill
                  label="Days Cleared"
                  value={`${aggregates.completedDays}/${TOTAL_DAYS}`}
                  icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                />
                <ProgressPill
                  label="Hours Logged"
                  value={`${aggregates.totalHours.toFixed(1)}h`}
                  icon={<Clock className="h-3.5 w-3.5" />}
                />
                <ProgressPill
                  label="Jan 15 Target"
                  value={`${aggregates.readinessBlocksDone}/${READINESS_TOTAL_BLOCKS}`}
                  percent={aggregates.readinessPct}
                  icon={<Flag className="h-3.5 w-3.5" />}
                />
                <ProgressPill
                  label="DSA Logged"
                  value={String(aggregates.totalDsaLogged)}
                  icon={<Code2 className="h-3.5 w-3.5" />}
                />
              </div>

              <PlanProgressStrip
                dailyLogs={state.dailyLogs}
                goalHours={state.settings.dailyStudyGoalHours}
                activeDay={activeStudyDay.day}
                onSelectDay={scrollToDay}
              />
            </div>
          </GlassCard>

          {/* Level Filter Strip */}
          <div className="flex flex-wrap items-center gap-1.5 px-1">
            <button
              type="button"
              onClick={() => setLevelFilter('ALL')}
              aria-pressed={levelFilter === 'ALL'}
              className="rounded-full px-3 py-1 text-xs font-medium transition-colors"
              style={{
                backgroundColor:
                  levelFilter === 'ALL'
                    ? 'var(--accent-glow)'
                    : 'rgba(var(--glass-border-base), 0.05)',
                border: `1px solid ${
                  levelFilter === 'ALL'
                    ? 'var(--accent-hex)'
                    : 'rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))'
                }`,
                color:
                  levelFilter === 'ALL'
                    ? 'var(--text-primary)'
                    : 'var(--text-muted)',
              }}
            >
              All Levels (31)
            </button>

            {SDE_LEVELS.map((lvl) => {
              const active = levelFilter === lvl.level;
              return (
                <button
                  key={lvl.level}
                  type="button"
                  onClick={() => setLevelFilter(lvl.level)}
                  aria-pressed={active}
                  title={lvl.description}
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
                    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                  }}
                >
                  {lvl.shortLabel} ({lvl.dayRange})
                </button>
              );
            })}
          </div>

          <PlanToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            phaseFilter={phaseFilter}
            onPhaseChange={setPhaseFilter}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            phaseCounts={aggregates.phaseCounts}
            matchingCount={filteredDays.length}
            hasActiveFilter={hasActiveFilter}
            onResetFilters={handleResetFilters}
            onJumpActiveDay={handleJumpActiveDay}
            onJumpNextIncomplete={handleJumpNextIncomplete}
            activeDayNumber={activeStudyDay.day}
          />

          {filteredDays.length === 0 ? (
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
                  No sprint days match your current filters.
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
          ) : (
            <div
              className={
                viewMode === 'detailed'
                  ? 'flex flex-col gap-4'
                  : 'grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3'
              }
            >
              {filteredDays.map((dayItem) => {
                const log =
                  state.dailyLogs[dayItem.date] ??
                  DEFAULT_LOGS_BY_DATE[dayItem.date];

                return (
                  <StudyDayCard
                    key={dayItem.day}
                    studyDay={dayItem}
                    log={log}
                    isToday={dayItem.date === todayKey}
                    isFocusedDay={dayItem.day === activeStudyDay.day}
                    goalHours={state.settings.dailyStudyGoalHours}
                    viewMode={viewMode}
                    onToggleBlock={toggleSessionBlock}
                    onAdjustHours={adjustStudyHours}
                    onToggleBonus={toggleBonusCheck}
                    onToggleHabit={toggleHabitDone}
                    onOpenOnToday={handleOpenOnToday}
                  />
                );
              })}
            </div>
          )}

          <footer className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-2 pb-2 text-[11px] text-[var(--text-muted)]">
            <span>
              <strong className="text-[var(--text-primary)]">Block A</strong> ·
              Daily Coding 2h 15m
            </span>
            <span>
              <strong className="text-[var(--text-primary)]">Block B</strong> ·
              Core Concepts 1h 15m
            </span>
            <span>
              <strong className="text-[var(--text-primary)]">Block C</strong> ·
              Coding Lab / LLD 1h 45m
            </span>
            <span>
              <strong className="text-[var(--text-primary)]">Block D</strong> ·
              Drill &amp; Prep 1h 15m
            </span>
          </footer>
        </motion.div>
      )}
    </div>
  );
}
