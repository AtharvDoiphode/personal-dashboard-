'use client';

import { useState, type FormEvent } from 'react';
import { format, parseISO } from 'date-fns';
import { ArrowUp, MessageSquareText, X } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { cn } from '@/lib/utils';

export interface QuickLogBoxProps {
  notes: { id: string; text: string; timestamp: string }[];
  onAddNote: (text: string) => void;
  onDeleteNote: (id: string) => void;
}

const SUGGESTION_CHIPS = [
  'Solved 1 Med cleanly',
  'Got stuck on edge case',
  'Reviewed SQL joins',
];

function formatNoteTime(iso: string): string {
  try {
    return format(parseISO(iso), 'HH:mm');
  } catch {
    return '--:--';
  }
}

export function QuickLogBox({
  notes,
  onAddNote,
  onDeleteNote,
}: QuickLogBoxProps) {
  const [draft, setDraft] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onAddNote(trimmed);
    setDraft('');
  };

  const hasText = draft.trim().length > 0;

  return (
    <GlassCard padding="md" className="flex h-full flex-col">
      <div className="flex h-full flex-col gap-3">
        {/* Header */}
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.09)',
                  color: 'var(--accent-hex)',
                }}
              >
                <MessageSquareText className="h-3.5 w-3.5" />
              </span>
              <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                Tell your prep log
              </h2>
            </div>

            <span
              className="tabular-nums-strict rounded-full px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
              }}
            >
              {notes.length}
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Drop a solved problem, bottleneck, or tiny win.
          </p>
        </div>

        {/* Input Row */}
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a quick note..."
            className="w-full rounded-full py-2.5 pl-4 pr-11 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)]"
            style={{
              backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
              border:
                '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
            }}
          />
          <button
            type="submit"
            disabled={!hasText}
            aria-label="Submit quick log note"
            className={cn(
              'absolute right-1.5 flex h-7 w-7 items-center justify-center rounded-full transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-40'
            )}
            style={{
              backgroundColor: hasText
                ? 'var(--accent-hex)'
                : 'rgba(var(--glass-border-base), 0.14)',
              color: hasText ? '#0f172a' : 'var(--text-muted)',
              boxShadow: hasText ? '0 4px 14px -4px var(--accent-glow)' : undefined,
            }}
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </form>

        {/* Quick Suggestion Chips */}
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTION_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => onAddNote(chip)}
              className="rounded-full px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
                border:
                  '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.8))',
              }}
            >
              + {chip}
            </button>
          ))}
        </div>

        {/* Scrollable Recent Notes */}
        <div
          className="min-h-[104px] flex-1 space-y-1.5 overflow-y-auto rounded-2xl p-2"
          style={{
            backgroundColor: 'rgba(var(--glass-border-base), 0.04)',
            border:
              '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.75))',
          }}
        >
          {notes.length === 0 ? (
            <p className="flex h-full min-h-[84px] items-center justify-center px-2 text-center text-[11px] text-[var(--text-muted)]">
              No reflections logged today yet.
            </p>
          ) : (
            notes.map((note) => (
              <div
                key={note.id}
                className="group flex items-start justify-between gap-2 rounded-xl px-2.5 py-1.5 text-xs transition-colors"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
                }}
              >
                <p className="min-w-0 flex-1 break-words leading-snug text-[var(--text-primary)]">
                  {note.text}
                </p>
                <div className="flex shrink-0 items-center gap-1 pt-0.5">
                  <span className="tabular-nums-strict text-[10px] text-[var(--text-muted)]">
                    {formatNoteTime(note.timestamp)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(note.id)}
                    aria-label="Delete note"
                    className="flex h-4 w-4 items-center justify-center rounded-full text-[var(--text-muted)] opacity-60 transition-opacity hover:text-[var(--text-primary)] group-hover:opacity-100"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </GlassCard>
  );
}

export default QuickLogBox;
