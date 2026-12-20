'use client';

import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Code2,
  Flag,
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
import { GlassCard } from '@/components/ui/GlassCard';
import { ProgressPill } from '@/components/ui/ProgressPill';
import { useDashboard } from '@/context/DashboardContext';
import { STUDY_PLAN_DAYS } from '@/data/studyPlanData';
import { createEmptyDailyLog } from '@/lib/storage';
import type { DailyLogEntry, StudyDay } from '@/types/dashboard';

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
      <div className="glass-panel h-[310px] animate-pulse rounded-[24px]" />
      <div className="glass-panel h-[116px] animate-pulse rounded-[24px]" />
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="glass-panel h-[220px] animate-pulse rounded-[24px]"
        />
      ))}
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
    adjustStudyHours,
    toggleBonusCheck,
    toggleHabitDone,
    setActiveDayOverride,
  } = useDashboard();

  const [searchQuery, setSearchQuery] = useState('');
  const [phaseFilter, setPhaseFilter] = useState<StudyDay['phase'] | 'ALL'>(
    'ALL'
  );
  const [statusFilter, setStatusFilter] = useState<PlanStatusFilter>('ALL');
  const [viewMode, setViewMode] = useState<PlanViewMode>('detailed');

  const hasActiveFilter =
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
          `day ${dayItem.day} ${dayItem.weekday} ${dayItem.displayDate} ${dayItem.phase} ${dayItem.milestone ?? ''} ${blocksText}`.toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }

      return true;
    });
  }, [phaseFilter, searchQuery, state.dailyLogs, statusFilter]);

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setPhaseFilter('ALL');
    setStatusFilter('ALL');
  }, []);

  const scrollToDay = useCallback(
    (dayNumber: number) => {
      const isVisible = filteredDays.some((d) => d.day === dayNumber);
      if (!isVisible) {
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

  if (!hydrated) {
    return <PlanSkeleton />;
  }

  return (
    <div className="space-y-5">
      {/* Hero Summary Card */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <GlassCard glow padding="lg">
          <div className="space-y-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-1.5">
                <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                  31-Day Sprint Plan
                </h1>
                <p className="text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                  Dec 21, 2026 – Jan 20, 2027 · Day 1 to Day 31 synced directly
                  with Today
                </p>
              </div>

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
            </div>

            <PlanProgressStrip
              dailyLogs={state.dailyLogs}
              goalHours={state.settings.dailyStudyGoalHours}
              activeDay={activeStudyDay.day}
              onSelectDay={scrollToDay}
            />
          </div>
        </GlassCard>
      </motion.section>

      {/* Filter & Navigation Toolbar */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, delay: 0.05, ease: 'easeOut' }}
      >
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
      </motion.section>

      {/* Plan Cards Container */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.34, delay: 0.1, ease: 'easeOut' }}
      >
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
      </motion.section>

      {/* Block Legend Footer */}
      <footer className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-2 pb-2 text-[11px] text-[var(--text-muted)]">
        <span>
          <strong className="text-[var(--text-primary)]">Block A</strong> · DSA
          2.5–3h
        </span>
        <span>
          <strong className="text-[var(--text-primary)]">Block B</strong> · CS /
          SQL / SD / CN / Linux 2h
        </span>
        <span>
          <strong className="text-[var(--text-primary)]">Block C</strong> · LLD /
          Dev / AWS / Projects 2h
        </span>
        <span>
          <strong className="text-[var(--text-primary)]">Block D</strong> ·
          Revision &amp; Output 45–60m
        </span>
      </footer>
    </div>
  );
}
