'use client';

import { useId, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Code2, RotateCcw, X } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { cn } from '@/lib/utils';
import type {
  Difficulty,
  DsaLanguage,
  DsaProblemEntry,
} from '@/types/dashboard';

export interface DsaGlassTankProps {
  problems: DsaProblemEntry[];
  goal: number;
  language: DsaLanguage;
  onAddProblem: (title: string, difficulty: Difficulty) => void;
  onUndo: () => void;
  onRemoveProblem: (id: string) => void;
}

const DIFFICULTY_DOT_COLORS: Record<Difficulty, string> = {
  Easy: '#34D399',
  Medium: '#FBBF24',
  Hard: '#FB7185',
};

const TANK_INNER_TOP = 26;
const TANK_INNER_BOTTOM = 152;
const TANK_INNER_HEIGHT = TANK_INNER_BOTTOM - TANK_INNER_TOP;

function getTankStatus(count: number, goal: number): string {
  if (count <= 0) return 'Empty tank';
  const pct = (count / Math.max(goal, 1)) * 100;
  if (pct < 50) return 'Flowing';
  if (pct < 100) return 'Getting there';
  return 'Target hit!';
}

export function DsaGlassTank({
  problems,
  goal,
  language,
  onAddProblem,
  onUndo,
  onRemoveProblem,
}: DsaGlassTankProps) {
  const clipId = useId();
  const liquidGradId = useId();
  const glassGradId = useId();

  const [titleInput, setTitleInput] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<Difficulty>('Medium');

  const safeGoal = Math.max(goal, 1);
  const count = problems.length;
  const fillRatio = Math.max(0, Math.min(1, count / safeGoal));
  const liquidHeight = fillRatio * TANK_INNER_HEIGHT;
  const liquidY = TANK_INNER_BOTTOM - liquidHeight;
  const remaining = Math.max(safeGoal - count, 0);
  const statusLabel = getTankStatus(count, safeGoal);

  const handleQuickAdd = (difficulty: Difficulty) => {
    setSelectedDifficulty(difficulty);
    const trimmed = titleInput.trim();
    const resolvedTitle = trimmed || `${difficulty} Problem #${count + 1}`;
    onAddProblem(resolvedTitle, difficulty);
    setTitleInput('');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    handleQuickAdd(selectedDifficulty);
  };

  return (
    <GlassCard
      glow={count >= safeGoal}
      padding="md"
      className="flex h-full flex-col"
    >
      <div className="flex h-full flex-col justify-between gap-4">
        {/* Header & Status */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.09)',
                  color: 'var(--accent-hex)',
                }}
              >
                <Code2 className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                DSA Tank
              </h2>
            </div>

            <span
              className="rounded-full px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)]"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                border:
                  '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
              }}
            >
              {language}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium"
              style={{
                backgroundColor:
                  count > 0
                    ? 'var(--accent-glow)'
                    : 'rgba(var(--glass-border-base), 0.07)',
                color: count > 0 ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  backgroundColor:
                    count > 0
                      ? 'var(--accent-hex)'
                      : 'rgba(var(--glass-border-base), 0.35)',
                }}
              />
              {statusLabel}
            </span>
            <span className="tabular-nums-strict text-[var(--text-muted)]">
              Goal: {goal} problems
            </span>
          </div>
        </div>

        {/* Main Tank + Quick Controls */}
        <div className="flex items-center gap-4">
          {/* Tapered SVG Glass Tank */}
          <div className="w-[106px] shrink-0 sm:w-[116px]">
            <svg
              viewBox="0 0 130 165"
              className="h-auto w-full"
              role="img"
              aria-label={`DSA tank filled ${count} of ${goal} problems`}
            >
              <defs>
                <clipPath id={clipId}>
                  <path d="M 22 24 L 108 24 L 96 149 Q 95 156 88 156 L 42 156 Q 35 156 34 149 Z" />
                </clipPath>
                <linearGradient id={liquidGradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent-hex)" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="var(--accent-hex)" stopOpacity="0.5" />
                </linearGradient>
                <linearGradient id={glassGradId} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
                  <stop offset="30%" stopColor="rgba(255,255,255,0.04)" />
                  <stop offset="100%" stopColor="rgba(255,255,255,0.14)" />
                </linearGradient>
              </defs>

              {/* Ambient Back Glass */}
              <path
                d="M 22 24 L 108 24 L 96 149 Q 95 156 88 156 L 42 156 Q 35 156 34 149 Z"
                fill={`url(#${glassGradId})`}
                stroke="rgba(var(--glass-border-base), 0.28)"
                strokeWidth="1.5"
              />

              {/* Animated Liquid Fill inside clipped silhouette */}
              <g clipPath={`url(#${clipId})`}>
                <motion.rect
                  x="16"
                  width="98"
                  fill={`url(#${liquidGradId})`}
                  initial={{ y: TANK_INNER_BOTTOM, height: 0 }}
                  animate={{ y: liquidY, height: liquidHeight + 8 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                />

                {/* Top Liquid Meniscus */}
                {count > 0 && (
                  <motion.ellipse
                    cx="65"
                    rx="46"
                    ry="5.5"
                    fill="var(--accent-hex)"
                    opacity="0.88"
                    initial={{ cy: TANK_INNER_BOTTOM }}
                    animate={{ cy: liquidY }}
                    transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                  />
                )}

                {/* Internal 25/50/75/100% Tick Markers */}
                {[0.25, 0.5, 0.75, 1].map((mark) => {
                  const yPos = TANK_INNER_BOTTOM - mark * TANK_INNER_HEIGHT;
                  return (
                    <g key={mark}>
                      <line
                        x1="34"
                        y1={yPos}
                        x2="44"
                        y2={yPos}
                        stroke="rgba(255,255,255,0.34)"
                        strokeWidth="1"
                        strokeLinecap="round"
                      />
                      <text
                        x="47"
                        y={yPos + 2.5}
                        fontSize="7"
                        fill="var(--text-muted)"
                        opacity="0.72"
                      >
                        {Math.round(mark * 100)}%
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* Specular Vertical Highlight Strip */}
              <path
                d="M 32 34 L 41 144"
                stroke="rgba(255,255,255,0.28)"
                strokeWidth="3.5"
                strokeLinecap="round"
                opacity="0.5"
              />

              {/* Top Glass Rim Ellipse */}
              <ellipse
                cx="65"
                cy="24"
                rx="43"
                ry="7"
                fill="rgba(var(--glass-border-base), 0.08)"
                stroke="rgba(var(--glass-border-base), 0.34)"
                strokeWidth="1.5"
              />
            </svg>
          </div>

          {/* Right Controls Column */}
          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <p className="tabular-nums-strict flex items-baseline gap-1.5">
                <span className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                  {count}
                </span>
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  of {goal} problems
                </span>
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                {count > safeGoal
                  ? 'Overachiever mode!'
                  : remaining === 0
                    ? 'Daily DSA goal complete.'
                    : `${remaining} left to hit daily goal`}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-2">
              <input
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                placeholder="Optional title (e.g. Two Sum)"
                className="w-full rounded-xl px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)]"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.07)',
                  border:
                    '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                }}
              />

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { label: '+ Easy', diff: 'Easy' },
                    { label: '+ Med', diff: 'Medium' },
                    { label: '+ Hard', diff: 'Hard' },
                  ] as const
                ).map(({ label, diff }) => {
                  const isSelected = selectedDifficulty === diff;
                  return (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => handleQuickAdd(diff)}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition-opacity hover:opacity-90'
                      )}
                      style={{
                        backgroundColor: isSelected
                          ? 'rgba(var(--glass-border-base), 0.14)'
                          : 'rgba(var(--glass-border-base), 0.07)',
                        border: `1px solid ${
                          isSelected
                            ? DIFFICULTY_DOT_COLORS[diff]
                            : 'rgba(var(--glass-border-base), var(--glass-border-alpha))'
                        }`,
                        color: 'var(--text-primary)',
                      }}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: DIFFICULTY_DOT_COLORS[diff] }}
                      />
                      {label}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={onUndo}
                  disabled={count === 0}
                  aria-label="Undo last logged problem"
                  className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.05)',
                    border:
                      '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))',
                  }}
                >
                  <RotateCcw className="h-3 w-3" />
                  Undo
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Logged Problems Chips List */}
        <div
          className="max-h-[96px] min-h-[54px] overflow-y-auto rounded-2xl p-2"
          style={{
            backgroundColor: 'rgba(var(--glass-border-base), 0.04)',
            border:
              '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.75))',
          }}
        >
          {count === 0 ? (
            <p className="flex h-[38px] items-center justify-center text-center text-[11px] text-[var(--text-muted)]">
              Log your first problem to fill today&apos;s tank.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {problems.map((item) => (
                <span
                  key={item.id}
                  className="inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] text-[var(--text-primary)]"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.09)',
                    border:
                      '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))',
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: DIFFICULTY_DOT_COLORS[item.difficulty],
                    }}
                  />
                  <span className="max-w-[140px] truncate">{item.title}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveProblem(item.id)}
                    aria-label={`Remove ${item.title}`}
                    className="ml-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </GlassCard>
  );
}

export default DsaGlassTank;
