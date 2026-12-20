'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCheck, Search, SearchX, X } from 'lucide-react';
import { TopicRow } from '@/components/syllabus/TopicRow';
import { GlassCard } from '@/components/ui/GlassCard';
import { SYLLABUS_MODULES } from '@/data/syllabusData';
import { useDashboard } from '@/context/DashboardContext';
import type {
  SyllabusModule,
  SyllabusTopic,
  TopicProgress,
} from '@/types/dashboard';

type ModuleFilter = 'ALL' | 'PENDING' | 'DONE' | 'P0';

const DEFAULT_PROGRESS: TopicProgress = {
  status: 'not_started',
  confidence: 0,
  note: '',
  updatedAt: '',
};

function SyllabusSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-14 animate-pulse rounded-2xl bg-white/5" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
          <div
            key={idx}
            className="glass-panel h-[112px] animate-pulse rounded-[24px]"
          />
        ))}
      </div>
    </div>
  );
}

export default function SyllabusPage() {
  const { state, hydrated, stats, setTopicProgress, cycleTopicStatus } =
    useDashboard();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  const [moduleFilter, setModuleFilter] = useState<ModuleFilter>('ALL');

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Keyboard shortcuts: "/" focuses search, "Escape" returns to 12 cards or clears search.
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

      if (event.key === 'Escape') {
        if (document.activeElement === searchInputRef.current) {
          if (searchQuery.length > 0) {
            event.preventDefault();
            setSearchQuery('');
          }
          return;
        }
        if (!isEditable && activeModuleId !== null) {
          event.preventDefault();
          setActiveModuleId(null);
          setModuleFilter('ALL');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModuleId, searchQuery.length]);

  const moduleCounts = useMemo(() => {
    const map = new Map<string, { revised: number; total: number; pct: number }>();
    for (const mod of SYLLABUS_MODULES) {
      let revised = 0;
      for (const topic of mod.topics) {
        if (state.topicProgress[topic.id]?.status === 'revised') {
          revised += 1;
        }
      }
      const total = mod.topics.length;
      const pct = total > 0 ? Math.round((revised / total) * 100) : 0;
      map.set(mod.id, { revised, total, pct });
    }
    return map;
  }, [state.topicProgress]);

  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return [];

    const matches: { topic: SyllabusTopic; mod: SyllabusModule }[] = [];
    for (const mod of SYLLABUS_MODULES) {
      for (const topic of mod.topics) {
        const note = state.topicProgress[topic.id]?.note ?? '';
        const haystack =
          `${mod.shortTitle} ${mod.title} ${topic.group} ${topic.title} ${topic.subtext ?? ''} ${note}`.toLowerCase();
        if (haystack.includes(query)) {
          matches.push({ topic, mod });
        }
      }
    }
    return matches;
  }, [searchQuery, state.topicProgress]);

  const activeModule = useMemo(() => {
    if (!activeModuleId) return null;
    return SYLLABUS_MODULES.find((m) => m.id === activeModuleId) ?? null;
  }, [activeModuleId]);

  const activeModuleGroups = useMemo(() => {
    if (!activeModule) return [];

    const filteredTopics = activeModule.topics.filter((topic) => {
      const status =
        state.topicProgress[topic.id]?.status ?? 'not_started';
      if (moduleFilter === 'PENDING') return status !== 'revised';
      if (moduleFilter === 'DONE') return status === 'revised';
      if (moduleFilter === 'P0') return topic.priority === 'P0';
      return true;
    });

    const groups: { name: string; topics: SyllabusTopic[] }[] = [];
    const indexMap = new Map<string, number>();

    for (const topic of filteredTopics) {
      const idx = indexMap.get(topic.group);
      if (idx !== undefined) {
        groups[idx].topics.push(topic);
      } else {
        indexMap.set(topic.group, groups.length);
        groups.push({ name: topic.group, topics: [topic] });
      }
    }

    return groups;
  }, [activeModule, moduleFilter, state.topicProgress]);

  const handleOpenModule = useCallback((moduleId: string) => {
    setSearchQuery('');
    setModuleFilter('ALL');
    setActiveModuleId(moduleId);
  }, []);

  const handleMarkModuleDone = useCallback(() => {
    if (!activeModule) return;
    for (const topic of activeModule.topics) {
      if (state.topicProgress[topic.id]?.status !== 'revised') {
        setTopicProgress(topic.id, { status: 'revised' });
      }
    }
  }, [activeModule, setTopicProgress, state.topicProgress]);

  if (!hydrated) {
    return <SyllabusSkeleton />;
  }

  const isSearching = searchQuery.trim().length > 0;
  const activeStats = activeModule ? moduleCounts.get(activeModule.id) : null;

  return (
    <div className="space-y-6">
      {/* Minimal Top Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Syllabus
          </h1>
          <p className="tabular-nums-strict mt-0.5 text-xs text-[var(--text-muted)] sm:text-sm">
            {stats.revisedTopics} / {stats.totalTopics} covered ·{' '}
            {stats.overallPct}%
          </p>
        </div>

        <div className="relative w-full sm:w-[290px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search any topic..."
            aria-label="Search any syllabus topic"
            className="w-full rounded-full py-2 pl-10 pr-9 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)] sm:text-sm"
            style={{
              backgroundColor: 'rgba(var(--glass-border-base), 0.07)',
              border:
                '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
            }}
          />
          {isSearching && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.1)',
              }}
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </header>

      {/* VIEW A: Search Mode */}
      {isSearching ? (
        <motion.section
          key="search-mode"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <GlassCard padding="none">
            <div
              className="flex items-center justify-between px-4 py-3 text-xs text-[var(--text-muted)] sm:px-5"
              style={{
                borderBottom: '1px solid rgba(var(--glass-border-base), 0.08)',
              }}
            >
              <span className="tabular-nums-strict font-medium">
                {searchResults.length} match
                {searchResults.length === 1 ? '' : 'es'}
              </span>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="font-medium text-[var(--text-primary)] hover:opacity-80"
              >
                Clear search
              </button>
            </div>

            {searchResults.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-12 text-center">
                <SearchX className="h-5 w-5 text-[var(--text-muted)]" />
                <p className="text-sm text-[var(--text-muted)]">
                  No topics match &ldquo;{searchQuery.trim()}&rdquo;
                </p>
              </div>
            ) : (
              <div>
                {searchResults.map(({ topic, mod }) => (
                  <TopicRow
                    key={topic.id}
                    topic={topic}
                    progress={state.topicProgress[topic.id] ?? DEFAULT_PROGRESS}
                    onCycleStatus={cycleTopicStatus}
                    onUpdateProgress={setTopicProgress}
                    moduleBadge={`${mod.id} · ${mod.shortTitle}`}
                    onClickModuleBadge={() => handleOpenModule(mod.id)}
                  />
                ))}
              </div>
            )}
          </GlassCard>
        </motion.section>
      ) : activeModule && activeStats ? (
        /* VIEW C: Focused Single-Module View */
        <motion.section
          key={activeModule.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-4"
        >
          {/* Slim Module Toolbar */}
          <div className="space-y-3">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveModuleId(null);
                    setModuleFilter('ALL');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-opacity hover:opacity-85"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                    border:
                      '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                  }}
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  All 8 Topics
                </button>

                <div className="min-w-0">
                  <h2 className="text-base font-semibold tracking-tight text-[var(--text-primary)] sm:text-lg">
                    {String(activeModule.number).padStart(2, '0')} ·{' '}
                    {activeModule.shortTitle}
                  </h2>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {activeModule.description}
                  </p>
                </div>

                <span
                  className="tabular-nums-strict rounded-full px-2.5 py-0.5 text-xs font-medium text-[var(--text-muted)]"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.07)',
                  }}
                >
                  {activeStats.revised} / {activeStats.total}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { value: 'ALL', label: 'All' },
                    { value: 'PENDING', label: 'Pending' },
                    { value: 'DONE', label: 'Done' },
                    { value: 'P0', label: 'P0 only' },
                  ] as const
                ).map((opt) => {
                  const active = moduleFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setModuleFilter(opt.value)}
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

                <button
                  type="button"
                  onClick={handleMarkModuleDone}
                  className="ml-1 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium text-[var(--text-primary)] transition-opacity hover:opacity-85"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.09)',
                    border:
                      '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                  }}
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all done
                </button>
              </div>
            </div>

            {/* Thin Full-Width Progress Bar */}
            <div
              className="h-1.5 w-full overflow-hidden rounded-full"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.1)',
              }}
            >
              <div
                className="h-full rounded-full transition-[width] duration-300 ease-out"
                style={{
                  width: `${activeStats.pct}%`,
                  backgroundColor: 'var(--accent-hex)',
                }}
              />
            </div>
          </div>

          {/* Focused Topics List */}
          <GlassCard padding="none">
            {activeModuleGroups.length === 0 ? (
              <p className="py-12 text-center text-xs text-[var(--text-muted)]">
                No topics match this filter inside {activeModule.shortTitle}.
              </p>
            ) : (
              <div>
                {activeModuleGroups.map((group) => (
                  <div key={group.name}>
                    <div
                      className="px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] sm:px-5"
                      style={{
                        backgroundColor: 'rgba(var(--glass-border-base), 0.03)',
                        borderBottom:
                          '1px solid rgba(var(--glass-border-base), 0.08)',
                      }}
                    >
                      {group.name}
                    </div>
                    <div>
                      {group.topics.map((topic) => (
                        <TopicRow
                          key={topic.id}
                          topic={topic}
                          progress={
                            state.topicProgress[topic.id] ?? DEFAULT_PROGRESS
                          }
                          onCycleStatus={cycleTopicStatus}
                          onUpdateProgress={setTopicProgress}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </motion.section>
      ) : (
        /* VIEW B: Calm 8-Card Grid */
        <motion.section
          key="grid-mode"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {SYLLABUS_MODULES.map((mod) => {
            const counts = moduleCounts.get(mod.id) ?? {
              revised: 0,
              total: mod.topics.length,
              pct: 0,
            };
            const isComplete = counts.pct === 100 && counts.total > 0;
            const paddedNum = String(mod.number).padStart(2, '0');

            return (
              <motion.button
                key={mod.id}
                type="button"
                whileTap={{ scale: 0.99 }}
                onClick={() => handleOpenModule(mod.id)}
                className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-hex)] rounded-[24px]"
              >
                <GlassCard interactive glow={isComplete} padding="md">
                  <div className="space-y-4">
                    {/* 1. Number Badge + Short Title */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="tabular-nums-strict flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl text-xs font-bold"
                          style={
                            isComplete
                              ? {
                                  backgroundColor: 'var(--accent-hex)',
                                  color: '#0f172a',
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
                          {paddedNum}
                        </span>
                        <h2 className="truncate text-sm font-semibold tracking-tight text-[var(--text-primary)] sm:text-base">
                          {mod.shortTitle}
                        </h2>
                      </div>

                      {isComplete && (
                        <span
                          className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold text-slate-950"
                          style={{ backgroundColor: 'var(--accent-hex)' }}
                        >
                          Done
                        </span>
                      )}
                    </div>

                    {/* 2 & 3. Slim Progress Bar + Right-Aligned Tabular Count */}
                    <div className="space-y-1.5">
                      <div
                        className="h-1.5 w-full overflow-hidden rounded-full"
                        style={{
                          backgroundColor:
                            'rgba(var(--glass-border-base), 0.1)',
                        }}
                      >
                        <div
                          className="h-full rounded-full transition-[width] duration-300 ease-out"
                          style={{
                            width: `${counts.pct}%`,
                            backgroundColor: 'var(--accent-hex)',
                          }}
                        />
                      </div>

                      <div className="flex justify-end">
                        <span className="tabular-nums-strict text-xs font-medium text-[var(--text-muted)]">
                          {counts.revised} / {counts.total}
                        </span>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              </motion.button>
            );
          })}
        </motion.section>
      )}
    </div>
  );
}
