'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Layers,
  Plus,
  RotateCcw,
  RotateCw,
  Search,
  SearchX,
  Target,
  X,
} from 'lucide-react';
import { MissLogCard } from '@/components/miss-log/MissLogCard';
import { MissLogForm } from '@/components/miss-log/MissLogForm';
import { MissPatternChart } from '@/components/miss-log/MissPatternChart';
import { GlassCard } from '@/components/ui/GlassCard';
import { ProgressPill } from '@/components/ui/ProgressPill';
import { useDashboard } from '@/context/DashboardContext';
import type { Difficulty, MissLogEntry } from '@/types/dashboard';

type QueueFilter = 'ALL' | 'DUE' | 'UPCOMING' | 'RESOLVED';
type SortMode = 'urgency' | 'newest' | 'hardest';

const DIFFICULTY_RANK: Record<Difficulty, number> = {
  Hard: 3,
  Medium: 2,
  Easy: 1,
};

function compareEntries(a: MissLogEntry, b: MissLogEntry, mode: SortMode) {
  if (mode === 'newest') {
    return b.dateAdded.localeCompare(a.dateAdded);
  }
  if (mode === 'hardest') {
    const diffRank = DIFFICULTY_RANK[b.difficulty] - DIFFICULTY_RANK[a.difficulty];
    if (diffRank !== 0) return diffRank;
    return a.revisitDate.localeCompare(b.revisitDate);
  }
  // urgency: unresolved before resolved, soonest revisitDate first
  if (a.resolved !== b.resolved) {
    return a.resolved ? 1 : -1;
  }
  return a.revisitDate.localeCompare(b.revisitDate);
}

function MissLogSkeleton() {
  return (
    <div className="space-y-5">
      <div className="glass-panel h-[320px] animate-pulse rounded-[24px]" />
      <div className="glass-panel h-[240px] animate-pulse rounded-[24px]" />
      <div className="glass-panel h-[112px] animate-pulse rounded-[24px]" />
      <div className="glass-panel h-[140px] animate-pulse rounded-[24px]" />
    </div>
  );
}

export default function MissLogPage() {
  const {
    state,
    hydrated,
    todayKey,
    addMissLogEntry,
    toggleMissResolved,
    markMissRevisited,
    deleteMissLogEntry,
  } = useDashboard();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<QueueFilter>('ALL');
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'ALL'>(
    'ALL'
  );
  const [patternFilter, setPatternFilter] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>('urgency');

  const problemInputRef = useRef<HTMLInputElement | null>(null);

  const aggregates = useMemo(() => {
    let resolvedCount = 0;
    let overdueCount = 0;
    let dueTodayCount = 0;
    let upcomingCount = 0;
    let totalRevisits = 0;

    for (const item of state.missLog) {
      totalRevisits += item.revisitedCount;
      if (item.resolved) {
        resolvedCount += 1;
      } else if (item.revisitDate < todayKey) {
        overdueCount += 1;
      } else if (item.revisitDate === todayKey) {
        dueTodayCount += 1;
      } else {
        upcomingCount += 1;
      }
    }

    const totalCount = state.missLog.length;
    const openCount = totalCount - resolvedCount;
    const dueNowCount = overdueCount + dueTodayCount;
    const resolvedPct =
      totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 0;

    return {
      totalCount,
      resolvedCount,
      openCount,
      overdueCount,
      dueTodayCount,
      dueNowCount,
      upcomingCount,
      totalRevisits,
      resolvedPct,
    };
  }, [state.missLog, todayKey]);

  const hasActiveFilter =
    searchQuery.trim().length > 0 ||
    statusFilter !== 'ALL' ||
    difficultyFilter !== 'ALL' ||
    patternFilter !== null;

  const filteredEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list: MissLogEntry[] = [];

    for (const entry of state.missLog) {
      if (statusFilter === 'DUE') {
        if (entry.resolved || entry.revisitDate > todayKey) continue;
      } else if (statusFilter === 'UPCOMING') {
        if (entry.resolved || entry.revisitDate <= todayKey) continue;
      } else if (statusFilter === 'RESOLVED') {
        if (!entry.resolved) continue;
      }

      if (
        difficultyFilter !== 'ALL' &&
        entry.difficulty !== difficultyFilter
      ) {
        continue;
      }

      if (
        patternFilter !== null &&
        entry.pattern.trim().toLowerCase() !== patternFilter.toLowerCase()
      ) {
        continue;
      }

      if (query.length > 0) {
        const haystack =
          `${entry.problemName} ${entry.pattern} ${entry.reasonMissed}`.toLowerCase();
        if (!haystack.includes(query)) continue;
      }

      list.push(entry);
    }

    list.sort((a, b) => compareEntries(a, b, sortMode));
    return list;
  }, [
    difficultyFilter,
    patternFilter,
    searchQuery,
    sortMode,
    state.missLog,
    statusFilter,
    todayKey,
  ]);

  const groupedSections = useMemo(() => {
    const dueNow: MissLogEntry[] = [];
    const upcoming: MissLogEntry[] = [];
    const resolved: MissLogEntry[] = [];

    for (const entry of filteredEntries) {
      if (entry.resolved) {
        resolved.push(entry);
      } else if (entry.revisitDate <= todayKey) {
        dueNow.push(entry);
      } else {
        upcoming.push(entry);
      }
    }

    dueNow.sort((a, b) => a.revisitDate.localeCompare(b.revisitDate));
    upcoming.sort((a, b) => a.revisitDate.localeCompare(b.revisitDate));
    resolved.sort((a, b) => b.dateAdded.localeCompare(a.dateAdded));

    return { dueNow, upcoming, resolved };
  }, [filteredEntries, todayKey]);

  const handleTogglePattern = useCallback((pattern: string) => {
    setPatternFilter((prev) => (prev === pattern ? null : pattern));
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setStatusFilter('ALL');
    setDifficultyFilter('ALL');
    setPatternFilter(null);
  }, []);

  const focusProblemInput = useCallback(() => {
    problemInputRef.current?.focus();
    problemInputRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  }, []);

  if (!hydrated) {
    return <MissLogSkeleton />;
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
                  Miss Log
                </h1>
                <p className="text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                  Every stuck problem turns into a 2-day re-solve trigger —
                  never repeat the same missed pattern twice.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <ProgressPill
                  label="Due Today"
                  value={String(aggregates.dueTodayCount)}
                  icon={<Target className="h-3.5 w-3.5" />}
                  accent={aggregates.dueTodayCount > 0}
                />
                <ProgressPill
                  label="Overdue"
                  value={String(aggregates.overdueCount)}
                  icon={<AlertCircle className="h-3.5 w-3.5" />}
                  accent={aggregates.overdueCount > 0}
                />
                <ProgressPill
                  label="Open Queue"
                  value={String(aggregates.openCount)}
                  icon={<Clock className="h-3.5 w-3.5" />}
                />
                <ProgressPill
                  label="Resolved"
                  value={`${aggregates.resolvedCount}/${aggregates.totalCount}`}
                  percent={aggregates.resolvedPct}
                  icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                />
                <ProgressPill
                  label="Revisits"
                  value={String(aggregates.totalRevisits)}
                  icon={<RotateCw className="h-3.5 w-3.5" />}
                />
              </div>
            </div>

            <MissPatternChart
              entries={state.missLog}
              selectedPattern={patternFilter}
              onSelectPattern={handleTogglePattern}
            />
          </div>
        </GlassCard>
      </motion.section>

      {/* Quick-Add Form */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, delay: 0.05, ease: 'easeOut' }}
      >
        <MissLogForm
          onAdd={addMissLogEntry}
          problemInputRef={problemInputRef}
        />
      </motion.section>

      {/* Queue Filter & Sort Toolbar */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.34, delay: 0.08, ease: 'easeOut' }}
      >
        <GlassCard padding="md">
          <div className="space-y-3.5">
            {/* Row 1: Search + Count + Sort */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search problems, patterns, or mistakes..."
                  aria-label="Search miss log entries"
                  className="w-full rounded-2xl py-2.5 pl-10 pr-10 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)] sm:text-sm"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.07)',
                    border:
                      '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                  }}
                />
                {searchQuery.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search query"
                    className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                    style={{
                      backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                    }}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
                <span
                  className="tabular-nums-strict rounded-full px-3 py-1.5 text-xs font-medium text-[var(--text-muted)]"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
                    border:
                      '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))',
                  }}
                >
                  {filteredEntries.length} of {aggregates.totalCount}
                </span>

                <select
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  aria-label="Sort miss log entries"
                  className="rounded-xl px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)]"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                    border:
                      '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                  }}
                >
                  <option value="urgency" className="bg-slate-900 text-white">
                    Sort: Urgency
                  </option>
                  <option value="newest" className="bg-slate-900 text-white">
                    Sort: Newest
                  </option>
                  <option value="hardest" className="bg-slate-900 text-white">
                    Sort: Hardest
                  </option>
                </select>
              </div>
            </div>

            {/* Row 2: Queue Tabs + Difficulty + Active Pattern Chip + Reset */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {/* Status Queue Tabs */}
                <div className="flex flex-wrap items-center gap-1">
                  {(
                    [
                      {
                        value: 'ALL',
                        label: `All (${aggregates.totalCount})`,
                      },
                      {
                        value: 'DUE',
                        label: `Due & Overdue (${aggregates.dueNowCount})`,
                      },
                      {
                        value: 'UPCOMING',
                        label: `Upcoming (${aggregates.upcomingCount})`,
                      },
                      {
                        value: 'RESOLVED',
                        label: `Resolved (${aggregates.resolvedCount})`,
                      },
                    ] as const
                  ).map((tab) => {
                    const active = statusFilter === tab.value;
                    return (
                      <button
                        key={tab.value}
                        type="button"
                        onClick={() => setStatusFilter(tab.value)}
                        aria-pressed={active}
                        className="tabular-nums-strict rounded-full px-2.5 py-1 text-xs font-medium transition-colors"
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
                        {tab.label}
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

                {/* Difficulty Pills */}
                <div className="flex flex-wrap items-center gap-1">
                  {(['ALL', 'Easy', 'Medium', 'Hard'] as const).map((diff) => {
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

                {patternFilter && (
                  <button
                    type="button"
                    onClick={() => setPatternFilter(null)}
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]"
                    style={{
                      backgroundColor: 'var(--accent-glow)',
                      border: '1px solid var(--accent-hex)',
                    }}
                  >
                    <span>Pattern: {patternFilter}</span>
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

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
        </GlassCard>
      </motion.section>

      {/* Entries Display / Empty States */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, delay: 0.12, ease: 'easeOut' }}
      >
        {state.missLog.length === 0 ? (
          <GlassCard padding="lg" className="text-center">
            <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-5">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-2xl"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                  color: 'var(--accent-hex)',
                }}
              >
                <Layers className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                Your 2-day loop starts clean
              </h3>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                Whenever you get stuck past 30–40 minutes, log the exact pattern
                you missed so you can re-solve it from scratch in 2 days.
              </p>
              <button
                type="button"
                onClick={focusProblemInput}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-slate-950 transition-opacity hover:opacity-90"
                style={{ backgroundColor: 'var(--accent-hex)' }}
              >
                <Plus className="h-3.5 w-3.5" />
                Log your first stuck problem
              </button>
            </div>
          </GlassCard>
        ) : filteredEntries.length === 0 ? (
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
                No miss log entries match your filters.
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
        ) : statusFilter === 'ALL' ? (
          <div className="space-y-6">
            {groupedSections.dueNow.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 px-1">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: 'var(--accent-hex)' }}
                  />
                  <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                    Due Now &amp; Overdue
                  </h2>
                  <span className="tabular-nums-strict text-xs text-[var(--text-muted)]">
                    ({groupedSections.dueNow.length})
                  </span>
                </div>
                <div className="space-y-3">
                  <AnimatePresence initial={false}>
                    {groupedSections.dueNow.map((entry) => (
                      <motion.div
                        key={entry.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.18 }}
                      >
                        <MissLogCard
                          entry={entry}
                          todayKey={todayKey}
                          onToggleResolved={toggleMissResolved}
                          onMarkRevisited={markMissRevisited}
                          onDelete={deleteMissLogEntry}
                          onFilterPattern={handleTogglePattern}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )}

            {groupedSections.upcoming.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 px-1">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: '#FBBF24' }}
                  />
                  <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                    Upcoming 2-Day Queue
                  </h2>
                  <span className="tabular-nums-strict text-xs text-[var(--text-muted)]">
                    ({groupedSections.upcoming.length})
                  </span>
                </div>
                <div className="space-y-3">
                  <AnimatePresence initial={false}>
                    {groupedSections.upcoming.map((entry) => (
                      <motion.div
                        key={entry.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.18 }}
                      >
                        <MissLogCard
                          entry={entry}
                          todayKey={todayKey}
                          onToggleResolved={toggleMissResolved}
                          onMarkRevisited={markMissRevisited}
                          onDelete={deleteMissLogEntry}
                          onFilterPattern={handleTogglePattern}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )}

            {groupedSections.resolved.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 px-1">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: '#34D399' }}
                  />
                  <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                    Resolved
                  </h2>
                  <span className="tabular-nums-strict text-xs text-[var(--text-muted)]">
                    ({groupedSections.resolved.length})
                  </span>
                </div>
                <div className="space-y-3">
                  <AnimatePresence initial={false}>
                    {groupedSections.resolved.map((entry) => (
                      <motion.div
                        key={entry.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.18 }}
                      >
                        <MissLogCard
                          entry={entry}
                          todayKey={todayKey}
                          onToggleResolved={toggleMissResolved}
                          onMarkRevisited={markMissRevisited}
                          onDelete={deleteMissLogEntry}
                          onFilterPattern={handleTogglePattern}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence initial={false}>
              {filteredEntries.map((entry) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18 }}
                >
                  <MissLogCard
                    entry={entry}
                    todayKey={todayKey}
                    onToggleResolved={toggleMissResolved}
                    onMarkRevisited={markMissRevisited}
                    onDelete={deleteMissLogEntry}
                    onFilterPattern={handleTogglePattern}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </motion.section>

      {/* Rule-of-Thumb Footer */}
      <footer className="px-2 pb-2 text-center text-[11px] text-[var(--text-muted)]">
        Anti-burnout loop: Time-box 30–40 min → Read optimal pattern → Log why
        you missed it → Re-solve from scratch 2 days later.
      </footer>
    </div>
  );
}
