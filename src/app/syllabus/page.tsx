'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpenCheck,
  Clock,
  FileText,
  RotateCcw,
  SearchX,
  ShieldAlert,
} from 'lucide-react';
import { ModuleAccordion } from '@/components/syllabus/ModuleAccordion';
import { SyllabusFilters } from '@/components/syllabus/SyllabusFilters';
import { GlassCard } from '@/components/ui/GlassCard';
import { ProgressPill } from '@/components/ui/ProgressPill';
import { useDashboard } from '@/context/DashboardContext';
import { SYLLABUS_MODULES } from '@/data/syllabusData';
import type {
  Priority,
  SyllabusModule,
  SyllabusTopic,
  TopicStatus,
} from '@/types/dashboard';

interface FilteredModuleEntry {
  module: SyllabusModule;
  topicsToShow: SyllabusTopic[];
}

function SyllabusSkeleton() {
  return (
    <div className="space-y-5">
      <div className="glass-panel h-[220px] animate-pulse rounded-[24px]" />
      <div className="glass-panel h-[112px] animate-pulse rounded-[24px]" />
      {[0, 1, 2].map((idx) => (
        <div
          key={idx}
          className="glass-panel h-[96px] animate-pulse rounded-[24px]"
        />
      ))}
    </div>
  );
}

export default function SyllabusPage() {
  const { state, hydrated, stats, setTopicProgress, cycleTopicStatus } =
    useDashboard();

  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<TopicStatus | 'ALL'>('ALL');
  const [notesOnly, setNotesOnly] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(['m02'])
  );

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Keyboard shortcuts: "/" focuses search, "Escape" clears focused search
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        Boolean(target?.isContentEditable);

      if (event.key === '/' && !isEditable && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (
        event.key === 'Escape' &&
        document.activeElement === searchInputRef.current &&
        searchQuery.length > 0
      ) {
        event.preventDefault();
        setSearchQuery('');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchQuery.length]);

  const hasActiveFilter =
    searchQuery.trim().length > 0 ||
    priorityFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    notesOnly;

  const notesSavedCount = useMemo(() => {
    return Object.values(state.topicProgress).filter(
      (entry) => entry.note.trim().length > 0
    ).length;
  }, [state.topicProgress]);

  const modulePctMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const mod of SYLLABUS_MODULES) {
      let revised = 0;
      for (const topic of mod.topics) {
        if (state.topicProgress[topic.id]?.status === 'revised') {
          revised += 1;
        }
      }
      const pct =
        mod.topics.length > 0
          ? Math.round((revised / mod.topics.length) * 100)
          : 0;
      map.set(mod.id, pct);
    }
    return map;
  }, [state.topicProgress]);

  const filteredModules = useMemo<FilteredModuleEntry[]>(() => {
    const query = searchQuery.trim().toLowerCase();

    return SYLLABUS_MODULES.map((mod) => {
      const topicsToShow = mod.topics.filter((topic) => {
        const progress = state.topicProgress[topic.id];
        const status: TopicStatus = progress?.status ?? 'not_started';

        if (priorityFilter !== 'ALL' && topic.priority !== priorityFilter) {
          return false;
        }
        if (statusFilter !== 'ALL' && status !== statusFilter) {
          return false;
        }
        if (notesOnly && !(progress?.note.trim().length)) {
          return false;
        }
        if (query.length > 0) {
          const haystack = `${mod.title} ${topic.group} ${topic.title} ${topic.subtext ?? ''} ${progress?.note ?? ''}`.toLowerCase();
          if (!haystack.includes(query)) {
            return false;
          }
        }
        return true;
      });

      return { module: mod, topicsToShow };
    }).filter((entry) => entry.topicsToShow.length > 0);
  }, [
    notesOnly,
    priorityFilter,
    searchQuery,
    state.topicProgress,
    statusFilter,
  ]);

  const matchingCount = useMemo(() => {
    return filteredModules.reduce(
      (sum, entry) => sum + entry.topicsToShow.length,
      0
    );
  }, [filteredModules]);

  const allExpanded = useMemo(() => {
    if (hasActiveFilter) return true;
    return SYLLABUS_MODULES.every((mod) => expandedIds.has(mod.id));
  }, [expandedIds, hasActiveFilter]);

  const handleToggleOpen = useCallback((moduleId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(moduleId)) {
        next.delete(moduleId);
      } else {
        next.add(moduleId);
      }
      return next;
    });
  }, []);

  const handleToggleExpandAll = useCallback(() => {
    setExpandedIds((prev) => {
      const everyOpen = SYLLABUS_MODULES.every((mod) => prev.has(mod.id));
      if (everyOpen) {
        return new Set<string>();
      }
      return new Set(SYLLABUS_MODULES.map((mod) => mod.id));
    });
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setPriorityFilter('ALL');
    setStatusFilter('ALL');
    setNotesOnly(false);
  }, []);

  const handleBulkUpdate = useCallback(
    (topicIds: string[], status: TopicStatus) => {
      for (const topicId of topicIds) {
        setTopicProgress(topicId, { status });
      }
    },
    [setTopicProgress]
  );

  const handleJumpToModule = useCallback((moduleId: string) => {
    setExpandedIds((prev) => {
      if (prev.has(moduleId)) return prev;
      const next = new Set(prev);
      next.add(moduleId);
      return next;
    });

    window.requestAnimationFrame(() => {
      const el = document.getElementById(`module-${moduleId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }, []);

  if (!hydrated) {
    return <SyllabusSkeleton />;
  }

  return (
    <div className="space-y-5">
      {/* Hero Summary Header */}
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
                  Syllabus Explorer
                </h1>
                <p className="text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                  12 modules · {stats.totalTopics} topics across DSA, Core CS,
                  SQL, System Design, LLD, DevOps, AWS &amp; AI
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <ProgressPill
                  label="Overall Mastery"
                  value={`${stats.overallPct}% (${stats.revisedTopics}/${stats.totalTopics})`}
                  percent={stats.overallPct}
                  icon={<BookOpenCheck className="h-3.5 w-3.5" />}
                  accent
                />
                <ProgressPill
                  label="P0 Core"
                  value={`${stats.p0Pct}% (${stats.p0Done}/${stats.p0Total})`}
                  percent={stats.p0Pct}
                  icon={<ShieldAlert className="h-3.5 w-3.5" />}
                />
                <ProgressPill
                  label="In Progress"
                  value={String(stats.inProgressTopics)}
                  icon={<Clock className="h-3.5 w-3.5" />}
                />
                <ProgressPill
                  label="Notes Saved"
                  value={String(notesSavedCount)}
                  icon={<FileText className="h-3.5 w-3.5" />}
                />
              </div>
            </div>

            {/* 12-Module Quick-Jump Strip */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
              {SYLLABUS_MODULES.map((mod) => {
                const pct = modulePctMap.get(mod.id) ?? 0;
                const padded = String(mod.number).padStart(2, '0');
                const isOpen = hasActiveFilter
                  ? filteredModules.some((m) => m.module.id === mod.id)
                  : expandedIds.has(mod.id);

                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => handleJumpToModule(mod.id)}
                    className="relative overflow-hidden rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[rgba(var(--glass-border-base),0.09)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-hex)]"
                    style={{
                      backgroundColor: isOpen
                        ? 'rgba(var(--glass-border-base), 0.1)'
                        : 'rgba(var(--glass-border-base), 0.05)',
                      border: `1px solid ${
                        pct === 100
                          ? 'var(--accent-hex)'
                          : 'rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))'
                      }`,
                    }}
                  >
                    <div className="flex items-center justify-between gap-1 text-[11px]">
                      <span className="tabular-nums-strict font-semibold text-[var(--text-primary)]">
                        M{padded}
                      </span>
                      <span
                        className="tabular-nums-strict text-[10px] font-medium"
                        style={{
                          color:
                            pct > 0 ? 'var(--accent-hex)' : 'var(--text-muted)',
                        }}
                      >
                        {pct}%
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                      {mod.shortTitle}
                    </p>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px]"
                      style={{
                        backgroundColor: 'rgba(var(--glass-border-base), 0.1)',
                      }}
                    >
                      <div
                        className="h-full transition-[width] duration-300 ease-out"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: 'var(--accent-hex)',
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </GlassCard>
      </motion.section>

      {/* Filter & Search Bar */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, delay: 0.05, ease: 'easeOut' }}
      >
        <SyllabusFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          priorityFilter={priorityFilter}
          onPriorityChange={setPriorityFilter}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          notesOnly={notesOnly}
          onToggleNotesOnly={() => setNotesOnly((prev) => !prev)}
          matchingCount={matchingCount}
          totalCount={stats.totalTopics}
          allExpanded={allExpanded}
          onToggleExpandAll={handleToggleExpandAll}
          onResetFilters={handleResetFilters}
          hasActiveFilter={hasActiveFilter}
          searchInputRef={searchInputRef}
        />
      </motion.section>

      {/* Modules Accordion List */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.34, delay: 0.1, ease: 'easeOut' }}
        className="space-y-4"
      >
        {filteredModules.length === 0 ? (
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
                No syllabus topics match your current filters.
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
          filteredModules.map(({ module: mod, topicsToShow }) => {
            const effectiveOpen = hasActiveFilter
              ? true
              : expandedIds.has(mod.id);

            return (
              <ModuleAccordion
                key={mod.id}
                module={mod}
                topicsToShow={topicsToShow}
                topicProgress={state.topicProgress}
                isOpen={effectiveOpen}
                hasActiveFilter={hasActiveFilter}
                onToggleOpen={handleToggleOpen}
                onCycleStatus={cycleTopicStatus}
                onUpdateProgress={setTopicProgress}
                onBulkUpdate={handleBulkUpdate}
              />
            );
          })
        )}
      </motion.section>

      {/* Priority Legend Footer */}
      <footer className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-2 pb-2 text-[11px] text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
            style={{
              backgroundColor: 'rgba(251, 113, 133, 0.14)',
              border: '1px solid rgba(251, 113, 133, 0.36)',
              color: '#FDA4AF',
            }}
          >
            P0
          </span>
          Deep / Code Daily
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
            style={{
              backgroundColor: 'rgba(96, 165, 250, 0.14)',
              border: '1px solid rgba(96, 165, 250, 0.34)',
              color: '#93C5FD',
            }}
          >
            P1
          </span>
          Hands-On Recap
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
            style={{
              backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
              border: '1px solid rgba(var(--glass-border-base), 0.2)',
              color: 'var(--text-muted)',
            }}
          >
            P2
          </span>
          Vocabulary &amp; Trade-Off Overview
        </span>
      </footer>
    </div>
  );
}
