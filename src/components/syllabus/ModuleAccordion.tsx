'use client';

import { useMemo, useState } from 'react';
import { CheckCheck, ChevronDown, RotateCcw, X } from 'lucide-react';
import { TopicRow } from '@/components/syllabus/TopicRow';
import { GlassCard } from '@/components/ui/GlassCard';
import { cn } from '@/lib/utils';
import type {
  Priority,
  SyllabusModule,
  SyllabusTopic,
  TopicProgress,
  TopicStatus,
} from '@/types/dashboard';

export interface ModuleAccordionProps {
  module: SyllabusModule;
  topicsToShow: SyllabusTopic[];
  topicProgress: Record<string, TopicProgress>;
  isOpen: boolean;
  hasActiveFilter: boolean;
  onToggleOpen: (moduleId: string) => void;
  onCycleStatus: (topicId: string) => void;
  onUpdateProgress: (topicId: string, patch: Partial<TopicProgress>) => void;
  onBulkUpdate: (topicIds: string[], status: TopicStatus) => void;
}

const DEFAULT_PROGRESS: TopicProgress = {
  status: 'not_started',
  confidence: 0,
  note: '',
  updatedAt: '',
};

const PRIORITY_BADGE_COLORS: Record<
  Priority,
  { bg: string; border: string; color: string }
> = {
  P0: {
    bg: 'rgba(251, 113, 133, 0.14)',
    border: 'rgba(251, 113, 133, 0.36)',
    color: '#FDA4AF',
  },
  P1: {
    bg: 'rgba(96, 165, 250, 0.14)',
    border: 'rgba(96, 165, 250, 0.34)',
    color: '#93C5FD',
  },
  P2: {
    bg: 'rgba(var(--glass-border-base), 0.08)',
    border: 'rgba(var(--glass-border-base), 0.2)',
    color: 'var(--text-muted)',
  },
};

export function ModuleAccordion({
  module,
  topicsToShow,
  topicProgress,
  isOpen,
  hasActiveFilter,
  onToggleOpen,
  onCycleStatus,
  onUpdateProgress,
  onBulkUpdate,
}: ModuleAccordionProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const metrics = useMemo(() => {
    let revisedCount = 0;
    let inProgressCount = 0;
    let p0Count = 0;
    let p0Done = 0;

    for (const topic of module.topics) {
      const status = topicProgress[topic.id]?.status ?? 'not_started';
      if (topic.priority === 'P0') {
        p0Count += 1;
        if (status === 'revised') {
          p0Done += 1;
        }
      }
      if (status === 'revised') {
        revisedCount += 1;
      } else if (status === 'in_progress') {
        inProgressCount += 1;
      }
    }

    const totalCount = module.topics.length;
    const pct =
      totalCount > 0 ? Math.round((revisedCount / totalCount) * 100) : 0;
    const inProgressPct =
      totalCount > 0 ? Math.round((inProgressCount / totalCount) * 100) : 0;

    return {
      revisedCount,
      inProgressCount,
      totalCount,
      p0Count,
      p0Done,
      pct,
      inProgressPct,
    };
  }, [module.topics, topicProgress]);

  const groupedTopics = useMemo(() => {
    const groups: { name: string; topics: SyllabusTopic[] }[] = [];
    const indexMap = new Map<string, number>();

    for (const topic of topicsToShow) {
      const existingIdx = indexMap.get(topic.group);
      if (existingIdx !== undefined) {
        groups[existingIdx].topics.push(topic);
      } else {
        indexMap.set(topic.group, groups.length);
        groups.push({ name: topic.group, topics: [topic] });
      }
    }
    return groups;
  }, [topicsToShow]);

  const visibleTopicIds = useMemo(
    () => topicsToShow.map((topic) => topic.id),
    [topicsToShow]
  );

  const priorityBadge = PRIORITY_BADGE_COLORS[module.defaultPriority];
  const paddedNumber = String(module.number).padStart(2, '0');

  const handleMarkAllRevised = () => {
    setConfirmReset(false);
    onBulkUpdate(visibleTopicIds, 'revised');
  };

  const handleConfirmReset = () => {
    onBulkUpdate(visibleTopicIds, 'not_started');
    setConfirmReset(false);
  };

  return (
    <div id={`module-${module.id}`} className="scroll-mt-6">
      <GlassCard padding="none" glow={metrics.pct === 100}>
        {/* Header Toggle Button */}
        <button
          type="button"
          onClick={() => onToggleOpen(module.id)}
          aria-expanded={isOpen}
          className="w-full px-4 py-4 text-left transition-colors hover:bg-[rgba(var(--glass-border-base),0.03)] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-hex)] sm:px-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            {/* Left Info */}
            <div className="flex min-w-0 items-start gap-3">
              <div
                className="tabular-nums-strict flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl text-xs font-bold"
                style={
                  metrics.pct === 100
                    ? {
                        backgroundColor: 'var(--accent-hex)',
                        color: '#0f172a',
                        boxShadow: '0 6px 18px -6px var(--accent-glow)',
                      }
                    : {
                        backgroundColor: 'rgba(var(--glass-border-base), 0.09)',
                        color: 'var(--text-primary)',
                        border:
                          '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                      }
                }
              >
                {paddedNumber}
              </div>

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)] sm:text-base">
                    {module.title}
                  </h2>
                  <span
                    className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
                    style={{
                      backgroundColor: priorityBadge.bg,
                      border: `1px solid ${priorityBadge.border}`,
                      color: priorityBadge.color,
                    }}
                  >
                    {module.defaultPriority}
                  </span>
                </div>
                <p className="line-clamp-1 text-xs text-[var(--text-muted)]">
                  {module.description}
                </p>
              </div>
            </div>

            {/* Right Stats + Chevron */}
            <div className="flex items-center justify-between gap-2 pl-12 sm:justify-end sm:pl-0">
              <div className="flex flex-wrap items-center gap-1.5">
                {hasActiveFilter && (
                  <span
                    className="tabular-nums-strict rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                    style={{
                      backgroundColor: 'var(--accent-glow)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {topicsToShow.length} match
                  </span>
                )}
                <span className="tabular-nums-strict text-xs font-medium text-[var(--text-muted)]">
                  {metrics.revisedCount} / {metrics.totalCount}
                </span>
                <span
                  className="tabular-nums-strict rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor:
                      metrics.pct > 0
                        ? 'rgba(var(--glass-border-base), 0.1)'
                        : 'rgba(var(--glass-border-base), 0.06)',
                    color:
                      metrics.pct === 100
                        ? 'var(--accent-hex)'
                        : 'var(--text-primary)',
                  }}
                >
                  {metrics.pct}%
                </span>
              </div>

              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-[var(--text-muted)] transition-transform duration-200"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
                }}
              >
                <ChevronDown
                  className={cn(
                    'h-4 w-4 transition-transform duration-200',
                    isOpen && 'rotate-180'
                  )}
                />
              </span>
            </div>
          </div>

          {/* 2-Segment Stacked Progress Bar */}
          <div
            className="mt-3.5 flex h-1.5 w-full overflow-hidden rounded-full"
            style={{
              backgroundColor: 'rgba(var(--glass-border-base), 0.1)',
            }}
          >
            <div
              className="h-full transition-[width] duration-300 ease-out"
              style={{
                width: `${metrics.pct}%`,
                backgroundColor: 'var(--accent-hex)',
              }}
            />
            <div
              className="h-full transition-[width] duration-300 ease-out"
              style={{
                width: `${Math.min(100 - metrics.pct, metrics.inProgressPct)}%`,
                backgroundColor: 'rgba(251, 191, 36, 0.55)',
              }}
            />
          </div>
        </button>

        {/* Expanded Body */}
        {isOpen && (
          <div
            style={{
              borderTop:
                '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))',
            }}
          >
            {/* Bulk Action Toolbar */}
            <div
              className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-5"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.03)',
                borderBottom:
                  '1px solid rgba(var(--glass-border-base), 0.08)',
              }}
            >
              <span className="tabular-nums-strict text-[11px] font-medium text-[var(--text-muted)]">
                P0 core: {metrics.p0Done}/{metrics.p0Count} · In progress:{' '}
                {metrics.inProgressCount}
              </span>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleMarkAllRevised}
                  className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-semibold text-slate-950 transition-opacity hover:opacity-90"
                  style={{ backgroundColor: 'var(--accent-hex)' }}
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all revised
                </button>

                {confirmReset ? (
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handleConfirmReset}
                      className="rounded-xl px-2.5 py-1 text-[11px] font-semibold transition-opacity hover:opacity-90"
                      style={{
                        backgroundColor: 'rgba(251, 113, 133, 0.22)',
                        border: '1px solid rgba(251, 113, 133, 0.5)',
                        color: '#FDA4AF',
                      }}
                    >
                      Confirm reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      aria-label="Cancel reset"
                      className="flex h-6 w-6 items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      style={{
                        backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                      }}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                    style={{
                      backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
                      border:
                        '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))',
                    }}
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Grouped Topic Rows */}
            <div>
              {groupedTopics.map((group) => {
                const groupRevised = group.topics.filter(
                  (t) => topicProgress[t.id]?.status === 'revised'
                ).length;

                return (
                  <div key={group.name}>
                    <div
                      className="flex items-center justify-between gap-2 px-4 py-2 sm:px-5"
                      style={{
                        backgroundColor: 'rgba(var(--glass-border-base), 0.04)',
                        borderBottom:
                          '1px solid rgba(var(--glass-border-base), 0.08)',
                      }}
                    >
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        {group.name}
                      </span>
                      <span className="tabular-nums-strict text-[11px] font-medium text-[var(--text-muted)]">
                        {groupRevised}/{group.topics.length}
                      </span>
                    </div>

                    <div>
                      {group.topics.map((topic) => (
                        <TopicRow
                          key={topic.id}
                          topic={topic}
                          progress={topicProgress[topic.id] ?? DEFAULT_PROGRESS}
                          onCycleStatus={onCycleStatus}
                          onUpdateProgress={onUpdateProgress}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
}

export default ModuleAccordion;
