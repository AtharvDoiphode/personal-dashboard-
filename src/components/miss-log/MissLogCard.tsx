'use client';

import { memo, useState } from 'react';
import { differenceInCalendarDays, format, parseISO } from 'date-fns';
import {
  CheckCircle2,
  ExternalLink,
  RotateCw,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { cn } from '@/lib/utils';
import type { Difficulty, MissLogEntry } from '@/types/dashboard';

export interface MissLogCardProps {
  entry: MissLogEntry;
  todayKey: string;
  onToggleResolved: (id: string) => void;
  onMarkRevisited: (id: string) => void;
  onDelete: (id: string) => void;
  onFilterPattern: (pattern: string) => void;
}

const DIFFICULTY_STYLES: Record<
  Difficulty,
  { color: string; bg: string; border: string }
> = {
  Easy: {
    color: '#34D399',
    bg: 'rgba(52, 211, 153, 0.14)',
    border: 'rgba(52, 211, 153, 0.34)',
  },
  Medium: {
    color: '#FBBF24',
    bg: 'rgba(251, 191, 36, 0.14)',
    border: 'rgba(251, 191, 36, 0.34)',
  },
  Hard: {
    color: '#FB7185',
    bg: 'rgba(251, 113, 133, 0.14)',
    border: 'rgba(251, 113, 133, 0.36)',
  },
};

function getSafeHttpUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function formatShortDate(dateKey: string): string {
  try {
    return format(parseISO(dateKey), 'MMM d');
  } catch {
    return dateKey;
  }
}

function getUrgencyBadge(entry: MissLogEntry, todayKey: string) {
  if (entry.resolved) {
    return {
      label: 'Resolved',
      bg: 'rgba(52, 211, 153, 0.14)',
      border: 'rgba(52, 211, 153, 0.34)',
      color: '#34D399',
      isDueToday: false,
    };
  }

  let diff = 0;
  try {
    diff = differenceInCalendarDays(
      parseISO(entry.revisitDate),
      parseISO(todayKey)
    );
  } catch {
    diff = 0;
  }

  if (diff < 0) {
    return {
      label: `Overdue ${Math.abs(diff)}d`,
      bg: 'rgba(251, 113, 133, 0.16)',
      border: 'rgba(251, 113, 133, 0.42)',
      color: '#FDA4AF',
      isDueToday: false,
    };
  }

  if (diff === 0) {
    return {
      label: 'Due today',
      bg: 'var(--accent-glow)',
      border: 'var(--accent-hex)',
      color: 'var(--text-primary)',
      isDueToday: true,
    };
  }

  if (diff === 1) {
    return {
      label: 'Tomorrow',
      bg: 'rgba(251, 191, 36, 0.15)',
      border: 'rgba(251, 191, 36, 0.36)',
      color: '#FCD34D',
      isDueToday: false,
    };
  }

  return {
    label: `In ${diff}d`,
    bg: 'rgba(var(--glass-border-base), 0.08)',
    border: 'rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.9))',
    color: 'var(--text-muted)',
    isDueToday: false,
  };
}

function MissLogCardInner({
  entry,
  todayKey,
  onToggleResolved,
  onMarkRevisited,
  onDelete,
  onFilterPattern,
}: MissLogCardProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const urgency = getUrgencyBadge(entry, todayKey);
  const diffStyle = DIFFICULTY_STYLES[entry.difficulty];
  const safeUrl = getSafeHttpUrl(entry.url);

  return (
    <GlassCard
      padding="md"
      glow={urgency.isDueToday}
      className={cn(entry.resolved && 'opacity-75')}
    >
      <div className="space-y-3">
        {/* Top Meta Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="tabular-nums-strict rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
            style={{
              backgroundColor: urgency.bg,
              border: `1px solid ${urgency.border}`,
              color: urgency.color,
            }}
          >
            {urgency.label}
          </span>

          <span
            className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
            style={{
              backgroundColor: diffStyle.bg,
              border: `1px solid ${diffStyle.border}`,
              color: diffStyle.color,
            }}
          >
            {entry.difficulty}
          </span>

          <button
            type="button"
            onClick={() => onFilterPattern(entry.pattern)}
            title={`Filter by ${entry.pattern}`}
            className="rounded-full px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)] transition-opacity hover:opacity-85"
            style={{
              backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
              border:
                '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))',
            }}
          >
            {entry.pattern}
          </button>

          {entry.revisitedCount > 0 && (
            <span
              className="tabular-nums-strict rounded-full px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)]"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
              }}
            >
              Revisited {entry.revisitedCount}×
            </span>
          )}
        </div>

        {/* Title Row */}
        <div className="flex items-start justify-between gap-2">
          <h3
            className={cn(
              'text-sm font-semibold tracking-tight sm:text-base',
              entry.resolved
                ? 'text-[var(--text-muted)] line-through'
                : 'text-[var(--text-primary)]'
            )}
          >
            {entry.problemName}
          </h3>

          {safeUrl && (
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${entry.problemName} link`}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                border:
                  '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))',
              }}
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        {/* Reason Missed */}
        <p className="whitespace-pre-wrap text-xs leading-relaxed text-[var(--text-muted)] sm:text-[13px]">
          {entry.reasonMissed}
        </p>

        {/* Footer Dates & Actions */}
        <div
          className="flex flex-col gap-2.5 pt-2.5 sm:flex-row sm:items-center sm:justify-between"
          style={{
            borderTop: '1px solid rgba(var(--glass-border-base), 0.08)',
          }}
        >
          <span className="tabular-nums-strict text-[11px] text-[var(--text-muted)]">
            Added {formatShortDate(entry.dateAdded)} · Revisit{' '}
            {formatShortDate(entry.revisitDate)}
          </span>

          <div className="flex flex-wrap items-center gap-1.5">
            {!entry.resolved && (
              <button
                type="button"
                onClick={() => onMarkRevisited(entry.id)}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-primary)] transition-opacity hover:opacity-85"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                  border:
                    '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                }}
              >
                <RotateCw className="h-3 w-3" />
                +2d Revisit
              </button>
            )}

            <button
              type="button"
              onClick={() => onToggleResolved(entry.id)}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition-opacity hover:opacity-90"
              style={
                entry.resolved
                  ? {
                      backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                      border:
                        '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                      color: 'var(--text-primary)',
                    }
                  : {
                      backgroundColor: 'var(--accent-hex)',
                      color: '#0f172a',
                    }
              }
            >
              {entry.resolved ? (
                <>
                  <Undo2 className="h-3 w-3" />
                  Reopen
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3 w-3" />
                  Mark revised
                </>
              )}
            </button>

            {confirmDelete ? (
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onDelete(entry.id)}
                  className="rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: 'rgba(251, 113, 133, 0.22)',
                    border: '1px solid rgba(251, 113, 133, 0.5)',
                    color: '#FDA4AF',
                  }}
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  aria-label="Cancel delete"
                  className="flex h-7 w-7 items-center justify-center rounded-xl text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                  }}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                aria-label={`Delete ${entry.problemName}`}
                className="flex h-7 w-7 items-center justify-center rounded-xl text-[var(--text-muted)] transition-colors hover:text-[#FDA4AF]"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.05)',
                  border:
                    '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.8))',
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

export const MissLogCard = memo(MissLogCardInner);

export default MissLogCard;
