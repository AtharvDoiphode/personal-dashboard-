'use client';

import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  Moon,
  RotateCcw,
} from 'lucide-react';
import { DailyTimetableCard } from '@/components/timetable/DailyTimetableCard';
import { GlassCard } from '@/components/ui/GlassCard';
import { ProgressPill } from '@/components/ui/ProgressPill';
import { useDashboard } from '@/context/DashboardContext';
import { STUDY_PLAN_DAYS } from '@/data/studyPlanData';
import { SDE_LEVELS } from '@/data/timetableData';
import { createEmptyDailyLog } from '@/lib/storage';
import { cn } from '@/lib/utils';

function TimetableSkeleton() {
  return (
    <div className="space-y-5">
      <div className="glass-panel h-[132px] animate-pulse rounded-[24px]" />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {[0, 1, 2, 3, 4, 5].map((idx) => (
          <div
            key={idx}
            className="glass-panel h-[68px] animate-pulse rounded-2xl"
          />
        ))}
      </div>
      <div className="glass-panel h-[580px] animate-pulse rounded-[24px]" />
    </div>
  );
}

export default function TimetablePage() {
  const {
    state,
    hydrated,
    todayKey,
    activeStudyDay,
    toggleTimetableSlot,
    setActiveDayOverride,
  } = useDashboard();

  if (!hydrated) {
    return <TimetableSkeleton />;
  }

  const activeLog =
    state.dailyLogs[activeStudyDay.date] ??
    createEmptyDailyLog(activeStudyDay.date);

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
    <div className="space-y-5">
      {/* Calm Hero Bar */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
      >
        <GlassCard glow padding="lg">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1.5">
              <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                Daily Timetable
              </h1>
              <p className="text-xs text-[var(--text-muted)] sm:text-sm">
                Starts Mon, Dec 21 · 10:00 AM – 7:00 PM daily (hard stop at 7 PM)
              </p>
            </div>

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
                  Day {activeStudyDay.day} of 31 · {activeStudyDay.weekday},{' '}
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
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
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
        </GlassCard>
      </motion.section>

      {/* Compact 6-Level Roadmap Strip */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.04, ease: 'easeOut' }}
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
      >
        {SDE_LEVELS.map((lvl) => {
          const isActive = activeStudyDay.level === lvl.level;
          return (
            <button
              key={lvl.level}
              type="button"
              onClick={() => setActiveDayOverride(lvl.startDay)}
              title={lvl.description}
              className={cn(
                'rounded-2xl px-3 py-2.5 text-left transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-hex)]'
              )}
              style={
                isActive
                  ? {
                      backgroundColor: 'var(--accent-glow)',
                      border: '1px solid var(--accent-hex)',
                      boxShadow: '0 6px 20px -10px var(--accent-glow)',
                    }
                  : {
                      backgroundColor: 'rgba(var(--glass-border-base), 0.05)',
                      border:
                        '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.9))',
                    }
              }
            >
              <div className="flex items-center justify-between gap-1 text-[11px]">
                <span className="font-semibold text-[var(--text-primary)]">
                  L{lvl.level}
                </span>
                <span className="tabular-nums-strict text-[10px] text-[var(--text-muted)]">
                  {lvl.dayRange}
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs font-medium text-[var(--text-muted)]">
                {lvl.title}
              </p>
            </button>
          );
        })}
      </motion.section>

      {/* Spacious Daily Timetable Card */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, delay: 0.08, ease: 'easeOut' }}
      >
        <DailyTimetableCard
          studyDay={activeStudyDay}
          log={activeLog}
          isToday={activeStudyDay.date === todayKey}
          hydrated={hydrated}
          onToggleSlot={toggleTimetableSlot}
        />
      </motion.section>
    </div>
  );
}
