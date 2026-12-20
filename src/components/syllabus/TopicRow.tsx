'use client';

import { memo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Clock, MessageSquare, Star } from 'lucide-react';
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
}

const PRIORITY_STYLES: Record<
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

const STATUS_LABELS: Record<TopicStatus, string> = {
  not_started: 'Not Started',
  in_progress: 'In Progress',
  revised: 'Revised',
};

const CONFIDENCE_LEVELS = [1, 2, 3, 4, 5] as const;

function TopicRowInner({
  topic,
  progress,
  onCycleStatus,
  onUpdateProgress,
}: TopicRowProps) {
  const [noteOpen, setNoteOpen] = useState(false);
  const [hoveredLevel, setHoveredLevel] = useState<number | null>(null);

  const hasNote = progress.note.trim().length > 0;
  const isRevised = progress.status === 'revised';
  const isInProgress = progress.status === 'in_progress';
  const priorityStyle = PRIORITY_STYLES[topic.priority];

  const handleConfidenceClick = (level: 1 | 2 | 3 | 4 | 5) => {
    const nextConfidence = progress.confidence === level ? 0 : level;
    onUpdateProgress(topic.id, { confidence: nextConfidence });
  };

  return (
    <div
      className="transition-colors"
      style={{
        borderBottom: '1px solid rgba(var(--glass-border-base), 0.08)',
      }}
    >
      {/* Main Row Strip */}
      <div className="flex flex-col gap-2.5 px-4 py-3 sm:px-5 md:flex-row md:items-center md:justify-between md:gap-4">
        {/* Left: Status Button + Title + Priority */}
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => onCycleStatus(topic.id)}
            aria-label={`${topic.title} — status: ${STATUS_LABELS[progress.status]}. Click to cycle status.`}
            title={`Status: ${STATUS_LABELS[progress.status]} (click to cycle)`}
            className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-hex)]"
            style={
              isRevised
                ? {
                    backgroundColor: 'var(--accent-hex)',
                    borderColor: 'var(--accent-hex)',
                    boxShadow: '0 0 12px -2px var(--accent-glow)',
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

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  'text-sm font-medium leading-snug transition-colors',
                  isRevised
                    ? 'text-[var(--text-muted)] line-through decoration-[rgba(var(--glass-border-base),0.4)]'
                    : 'text-[var(--text-primary)]'
                )}
              >
                {topic.title}
              </span>
              <span
                className="inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold tracking-wide"
                style={{
                  backgroundColor: priorityStyle.bg,
                  border: `1px solid ${priorityStyle.border}`,
                  color: priorityStyle.color,
                }}
              >
                {topic.priority}
              </span>
            </div>

            {topic.subtext && (
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-muted)]">
                {topic.subtext}
              </p>
            )}
          </div>
        </div>

        {/* Right: 1–5 Confidence Dots + Note Toggle */}
        <div className="flex items-center justify-between gap-3 pl-8 md:justify-end md:pl-0">
          <div
            className="flex items-center gap-1"
            onMouseLeave={() => setHoveredLevel(null)}
            title={`Confidence: ${progress.confidence}/5`}
          >
            {CONFIDENCE_LEVELS.map((level) => {
              const active =
                hoveredLevel !== null
                  ? level <= hoveredLevel
                  : level <= progress.confidence;

              return (
                <button
                  key={level}
                  type="button"
                  onMouseEnter={() => setHoveredLevel(level)}
                  onClick={() => handleConfidenceClick(level)}
                  aria-label={`Set confidence for ${topic.title} to ${level} out of 5`}
                  aria-pressed={progress.confidence === level}
                  className="flex h-6 w-6 items-center justify-center rounded-lg transition-transform hover:scale-110 focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-hex)]"
                >
                  <Star
                    className="h-3.5 w-3.5 transition-colors"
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

          <button
            type="button"
            onClick={() => setNoteOpen((prev) => !prev)}
            aria-expanded={noteOpen}
            aria-label={`${noteOpen ? 'Close' : 'Open'} note for ${topic.title}`}
            title={hasNote ? 'View / edit note' : 'Add note'}
            className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-hex)]"
            style={{
              backgroundColor: noteOpen
                ? 'var(--accent-glow)'
                : 'rgba(var(--glass-border-base), 0.06)',
              border: `1px solid ${
                noteOpen
                  ? 'var(--accent-hex)'
                  : 'rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))'
              }`,
              color:
                noteOpen || hasNote
                  ? 'var(--text-primary)'
                  : 'var(--text-muted)',
            }}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            {hasNote && (
              <span
                aria-hidden="true"
                className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: 'var(--accent-hex)' }}
              />
            )}
          </button>
        </div>
      </div>

      {/* Expandable Note Drawer */}
      <AnimatePresence initial={false}>
        {noteOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="space-y-3 px-4 pb-4 pt-1 sm:px-5 md:pl-12">
              <textarea
                rows={2}
                value={progress.note}
                onChange={(e) =>
                  onUpdateProgress(topic.id, { note: e.target.value })
                }
                placeholder="Add key pattern, trick, SQL syntax, or mistake note..."
                className="w-full resize-y rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)]"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
                  border:
                    '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                }}
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                {/* Direct Status Quick-Select Pills */}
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

                {/* Saved Label + Clear Button */}
                <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                  <span>Saved locally</span>
                  {hasNote && (
                    <button
                      type="button"
                      onClick={() => onUpdateProgress(topic.id, { note: '' })}
                      className="rounded-lg px-2 py-0.5 font-medium text-[var(--text-primary)] transition-opacity hover:opacity-85"
                      style={{
                        backgroundColor: 'rgba(var(--glass-border-base), 0.09)',
                      }}
                    >
                      Clear
                    </button>
                  )}
                </div>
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
