'use client';

import { memo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Clock, FileText, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import type {
  Priority,
  SyllabusTopic,
  TopicProgress,
  TopicStatus,
} from '@/types/dashboard';

export interface TopicRowProps {
  topic: SyllabusTopic;
  progress: TopicProgress;
  onCycleStatus: (topicId: string) => void;
  onUpdateProgress: (topicId: string, patch: Partial<TopicProgress>) => void;
  moduleBadge?: string;
  onClickModuleBadge?: () => void;
}

const STATUS_LABELS: Record<TopicStatus, string> = {
  not_started: 'Not Started',
  in_progress: 'In Progress',
  revised: 'Revised',
};

const PRIORITY_LABELS: Record<Priority, string> = {
  P0: 'P0 Core',
  P1: 'P1 Hands-On',
  P2: 'P2 Overview',
};

const CONFIDENCE_LEVELS = [1, 2, 3, 4, 5] as const;

function TopicRowInner({
  topic,
  progress,
  onCycleStatus,
  onUpdateProgress,
  moduleBadge,
  onClickModuleBadge,
}: TopicRowProps) {
  const [open, setOpen] = useState(false);

  const isRevised = progress.status === 'revised';
  const isInProgress = progress.status === 'in_progress';
  const hasNote = progress.note.trim().length > 0;

  const handleConfidenceClick = (level: 1 | 2 | 3 | 4 | 5) => {
    const nextConfidence = progress.confidence === level ? 0 : level;
    onUpdateProgress(topic.id, { confidence: nextConfidence });
  };

  return (
    <div
      style={{
        borderBottom: '1px solid rgba(var(--glass-border-base), 0.08)',
      }}
    >
      {/* Calm Single-Line Row */}
      <div className="group flex items-center gap-3 px-3 py-2.5 sm:px-4">
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => onCycleStatus(topic.id)}
          aria-label={`${topic.title} — ${STATUS_LABELS[progress.status]}. Click to cycle status.`}
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-hex)]"
          style={
            isRevised
              ? {
                  backgroundColor: 'var(--accent-hex)',
                  borderColor: 'var(--accent-hex)',
                  color: '#0f172a',
                }
              : isInProgress
                ? {
                    backgroundColor: 'rgba(251, 191, 36, 0.2)',
                    borderColor: 'rgba(251, 191, 36, 0.72)',
                    color: '#FBBF24',
                  }
                : {
                    backgroundColor: 'transparent',
                    borderColor: 'rgba(var(--glass-border-base), 0.3)',
                  }
          }
        >
          {isRevised ? (
            <Check className="h-3 w-3 stroke-[2.8]" />
          ) : isInProgress ? (
            <Clock className="h-3 w-3" />
          ) : null}
        </motion.button>

        {/* Clickable Body Opens Detail Drawer */}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg py-0.5 text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-hex)]"
        >
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={cn(
                'truncate text-sm font-medium transition-colors',
                isRevised
                  ? 'text-[var(--text-muted)] line-through decoration-[rgba(var(--glass-border-base),0.4)]'
                  : 'text-[var(--text-primary)]'
              )}
            >
              {topic.title}
            </span>

            {topic.priority === 'P0' && (
              <span
                className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold"
                style={{
                  backgroundColor: 'rgba(251, 113, 133, 0.14)',
                  border: '1px solid rgba(251, 113, 133, 0.32)',
                  color: '#FDA4AF',
                }}
              >
                P0
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {hasNote && (
              <FileText
                className="h-3.5 w-3.5"
                style={{ color: 'var(--accent-hex)' }}
                aria-label="Has note"
              />
            )}
            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 text-[var(--text-muted)] transition-all duration-200',
                open
                  ? 'rotate-180 opacity-100'
                  : 'opacity-0 group-hover:opacity-70 group-focus-within:opacity-70'
              )}
            />
          </div>
        </button>

        {moduleBadge && onClickModuleBadge && (
          <button
            type="button"
            onClick={onClickModuleBadge}
            className="hidden shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] sm:inline-flex"
            style={{
              backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
              border:
                '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))',
            }}
          >
            {moduleBadge}
          </button>
        )}
      </div>

      {/* Focused Detail Drawer */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="space-y-3 px-4 pb-4 pl-11 pt-1 sm:pl-12">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                <span
                  className="rounded-md px-2 py-0.5 text-[10px] font-semibold"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {PRIORITY_LABELS[topic.priority]}
                </span>
                {topic.subtext && <span>{topic.subtext}</span>}
              </div>

              {/* Status Pills + Confidence Dots */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    ['not_started', 'in_progress', 'revised'] as TopicStatus[]
                  ).map((status) => {
                    const active = progress.status === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => onUpdateProgress(topic.id, { status })}
                        aria-pressed={active}
                        className="rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors"
                        style={{
                          backgroundColor: active
                            ? 'var(--accent-glow)'
                            : 'rgba(var(--glass-border-base), 0.06)',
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
                        {STATUS_LABELS[status]}
                      </button>
                    );
                  })}
                </div>

                <div
                  className="flex items-center gap-0.5"
                  title={`Confidence: ${progress.confidence}/5`}
                >
                  {CONFIDENCE_LEVELS.map((level) => {
                    const active = level <= progress.confidence;
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => handleConfidenceClick(level)}
                        aria-label={`Set confidence to ${level} out of 5`}
                        aria-pressed={progress.confidence === level}
                        className="flex h-6 w-6 items-center justify-center rounded-lg transition-transform hover:scale-110"
                      >
                        <Star
                          className="h-3.5 w-3.5"
                          style={{
                            color: active
                              ? 'var(--accent-hex)'
                              : 'rgba(var(--glass-border-base), 0.28)',
                            fill: active ? 'var(--accent-hex)' : 'transparent',
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clean Note Textarea */}
              <div className="space-y-1.5">
                <textarea
                  rows={2}
                  value={progress.note}
                  onChange={(e) =>
                    onUpdateProgress(topic.id, { note: e.target.value })
                  }
                  placeholder="Add key pattern, syntax, or mistake note..."
                  className="w-full resize-y rounded-xl px-3 py-2 text-xs leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)]"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
                    border:
                      '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                  }}
                />

                {hasNote && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => onUpdateProgress(topic.id, { note: '' })}
                      className="rounded-lg px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                      style={{
                        backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                      }}
                    >
                      Clear note
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export const TopicRow = memo(TopicRowInner);

export default TopicRow;
