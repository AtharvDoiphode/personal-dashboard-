'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
} from 'react';
import { Check, Plus } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import type { Difficulty, MissLogEntry } from '@/types/dashboard';

export interface MissLogFormProps {
  onAdd: (
    entry: Omit<
      MissLogEntry,
      'id' | 'dateAdded' | 'revisitDate' | 'resolved' | 'revisitedCount'
    >
  ) => void;
  problemInputRef?: RefObject<HTMLInputElement | null>;
}

export const PATTERN_SUGGESTIONS: string[] = [
  'Arrays',
  'Strings',
  'Hashing',
  'Two Pointers',
  'Sliding Window',
  'Binary Search',
  'Recursion',
  'Backtracking',
  'Linked Lists',
  'Stacks & Queues',
  'Monotonic Stack',
  'Heaps',
  'Binary Trees',
  'BST',
  'Tries',
  'Graphs (BFS/DFS)',
  'Topo Sort / Dijkstra',
  'Union-Find (DSU)',
  'Dynamic Programming',
  'Greedy',
  'Bit Manipulation',
  'SQL / DBMS',
  'LLD / OOP',
  'System Design',
  'Core CS (OS/CN)',
];

const DIFFICULTY_OPTIONS: {
  value: Difficulty;
  color: string;
  bg: string;
}[] = [
  { value: 'Easy', color: '#34D399', bg: 'rgba(52, 211, 153, 0.16)' },
  { value: 'Medium', color: '#FBBF24', bg: 'rgba(251, 191, 36, 0.16)' },
  { value: 'Hard', color: '#FB7185', bg: 'rgba(251, 113, 133, 0.16)' },
];

function validateHttpUrl(raw: string): string | null {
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

export function MissLogForm({ onAdd, problemInputRef }: MissLogFormProps) {
  const datalistId = useId();
  const [problemName, setProblemName] = useState('');
  const [pattern, setPattern] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [url, setUrl] = useState('');
  const [reasonMissed, setReasonMissed] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);
  const [justLogged, setJustLogged] = useState(false);

  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const submitEntry = () => {
    const cleanName = problemName.trim();
    const cleanPattern = pattern.trim() || 'General Pattern';
    const cleanReason = reasonMissed.trim();
    const cleanUrlInput = url.trim();

    if (!cleanName || !cleanReason) {
      return;
    }

    let safeUrl: string | undefined;
    if (cleanUrlInput.length > 0) {
      const validated = validateHttpUrl(cleanUrlInput);
      if (!validated) {
        setUrlError('Enter a valid http:// or https:// URL');
        return;
      }
      safeUrl = validated;
    }

    setUrlError(null);
    onAdd({
      problemName: cleanName,
      pattern: cleanPattern,
      difficulty,
      url: safeUrl,
      reasonMissed: cleanReason,
    });

    setProblemName('');
    setPattern('');
    setUrl('');
    setReasonMissed('');
    setJustLogged(true);

    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setJustLogged(false);
    }, 2400);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitEntry();
  };

  const handleTextareaKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      submitEntry();
    }
  };

  const canSubmit =
    problemName.trim().length > 0 && reasonMissed.trim().length > 0;

  return (
    <GlassCard padding="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
              Log a Stuck Problem
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Automatically schedules a +2 day re-solve reminder.
            </p>
          </div>

          {justLogged && (
            <span
              role="status"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-[var(--text-primary)]"
              style={{
                backgroundColor: 'var(--accent-glow)',
                border: '1px solid var(--accent-hex)',
              }}
            >
              <Check
                className="h-3.5 w-3.5"
                style={{ color: 'var(--accent-hex)' }}
              />
              Logged — revisit in 2 days
            </span>
          )}
        </div>

        {/* Row 1: Problem Name, Pattern, Difficulty */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="space-y-1 md:col-span-5">
            <label
              htmlFor="miss-problem-name"
              className="text-[11px] font-medium text-[var(--text-muted)]"
            >
              Problem name *
            </label>
            <input
              ref={problemInputRef}
              id="miss-problem-name"
              type="text"
              required
              value={problemName}
              onChange={(e) => setProblemName(e.target.value)}
              placeholder="e.g. Minimum Window Substring"
              className="w-full rounded-xl px-3.5 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)] sm:text-sm"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.07)',
                border:
                  '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
              }}
            />
          </div>

          <div className="space-y-1 md:col-span-4">
            <label
              htmlFor="miss-pattern"
              className="text-[11px] font-medium text-[var(--text-muted)]"
            >
              Pattern / topic
            </label>
            <input
              id="miss-pattern"
              type="text"
              list={datalistId}
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="e.g. Sliding Window"
              className="w-full rounded-xl px-3.5 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)] sm:text-sm"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.07)',
                border:
                  '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
              }}
            />
            <datalist id={datalistId}>
              {PATTERN_SUGGESTIONS.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </div>

          <div className="space-y-1 md:col-span-3">
            <span className="block text-[11px] font-medium text-[var(--text-muted)]">
              Difficulty
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {DIFFICULTY_OPTIONS.map((opt) => {
                const active = difficulty === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setDifficulty(opt.value)}
                    aria-pressed={active}
                    className="rounded-xl px-2 py-2 text-[11px] font-semibold transition-colors"
                    style={{
                      backgroundColor: active
                        ? opt.bg
                        : 'rgba(var(--glass-border-base), 0.06)',
                      border: `1px solid ${
                        active
                          ? opt.color
                          : 'rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.9))'
                      }`,
                      color: active ? opt.color : 'var(--text-muted)',
                    }}
                  >
                    {opt.value === 'Medium' ? 'Med' : opt.value}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Row 2: Optional URL */}
        <div className="space-y-1">
          <label
            htmlFor="miss-url"
            className="text-[11px] font-medium text-[var(--text-muted)]"
          >
            Problem URL (optional)
          </label>
          <input
            id="miss-url"
            type="text"
            inputMode="url"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (urlError) setUrlError(null);
            }}
            placeholder="https://leetcode.com/problems/..."
            className="w-full rounded-xl px-3.5 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)] sm:text-sm"
            style={{
              backgroundColor: 'rgba(var(--glass-border-base), 0.07)',
              border: `1px solid ${
                urlError
                  ? 'rgba(251, 113, 133, 0.7)'
                  : 'rgba(var(--glass-border-base), var(--glass-border-alpha))'
              }`,
            }}
          />
          {urlError && (
            <p className="text-[11px] text-[#FDA4AF]" role="alert">
              {urlError}
            </p>
          )}
        </div>

        {/* Row 3: Reason Missed + Submit */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-1">
            <label
              htmlFor="miss-reason"
              className="text-[11px] font-medium text-[var(--text-muted)]"
            >
              Pattern missed / why I got stuck * (Ctrl/Cmd + Enter to submit)
            </label>
            <textarea
              id="miss-reason"
              rows={2}
              required
              value={reasonMissed}
              onChange={(e) => setReasonMissed(e.target.value)}
              onKeyDown={handleTextareaKeyDown}
              placeholder="e.g. Forgot to shrink left pointer when valid window count matched..."
              className="w-full resize-y rounded-xl px-3.5 py-2 text-xs leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)] sm:text-sm"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.07)',
                border:
                  '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-slate-950 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
            style={{
              backgroundColor: 'var(--accent-hex)',
              boxShadow: canSubmit
                ? '0 8px 20px -6px var(--accent-glow)'
                : undefined,
            }}
          >
            <Plus className="h-4 w-4" />
            Log Miss (+2d Revisit)
          </button>
        </div>
      </form>
    </GlassCard>
  );
}

export default MissLogForm;
