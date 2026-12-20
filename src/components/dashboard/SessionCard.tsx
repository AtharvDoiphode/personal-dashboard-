'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Layers } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { cn } from '@/lib/utils';
import type { SessionBlockKey, StudyDay } from '@/types/dashboard';

export interface SessionCardProps {
  studyDay: StudyDay;
  completedBlocks: SessionBlockKey[];
  onToggleBlock: (blockKey: SessionBlockKey) => void;
  onJumpToPlan?: () => void;
}

function getSessionStatus(completedCount: number): string {
  if (completedCount === 0) return '0/4 done';
  if (completedCount === 1) return 'In motion';
  if (completedCount === 2) return 'Halfway';
  if (completedCount === 3) return 'Almost clear';
  return 'All blocks done';
}

export function SessionCard({
  studyDay,
  completedBlocks,
  onToggleBlock,
  onJumpToPlan,
}: SessionCardProps) {
  const completedCount = studyDay.blocks.filter((block) =>
    completedBlocks.includes(block.key)
  ).length;
  const statusLabel = getSessionStatus(completedCount);

  return (
    <GlassCard
      glow={completedCount === studyDay.blocks.length}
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
                <Layers className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                Today&apos;s Sessions
              </h2>
            </div>

            <span
              className="tabular-nums-strict rounded-full px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)]"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.07)',
                border:
                  '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
              }}
            >
              Day {studyDay.day} · {studyDay.phase}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium"
              style={{
                backgroundColor:
                  completedCount > 0
                    ? 'var(--accent-glow)'
                    : 'rgba(var(--glass-border-base), 0.07)',
                color:
                  completedCount > 0
                    ? 'var(--text-primary)'
                    : 'var(--text-muted)',
              }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  backgroundColor:
                    completedCount > 0
                      ? 'var(--accent-hex)'
                      : 'rgba(var(--glass-border-base), 0.35)',
                }}
              />
              {statusLabel}
            </span>

            {studyDay.milestone && (
              <span
                className="rounded-full px-2.5 py-1 text-[11px] font-semibold"
                style={{
                  backgroundColor: 'var(--accent-glow)',
                  color: 'var(--text-primary)',
                  border:
                    '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                }}
              >
                {studyDay.milestone}
              </span>
            )}
          </div>
        </div>

        {/* 4 Interactive Session Pill Bars */}
        <div className="flex-1 space-y-2.5">
          {studyDay.blocks.map((block) => {
            const isDone = completedBlocks.includes(block.key);

            return (
              <motion.button
                key={block.key}
                type="button"
                whileTap={{ scale: 0.99 }}
                onClick={() => onToggleBlock(block.key)}
                aria-pressed={isDone}
                title={block.task}
                className="group relative flex min-h-[60px] w-full items-center gap-3 overflow-hidden rounded-2xl px-3.5 py-2.5 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-hex)]"
                style={
                  isDone
                    ? {
                        background:
                          'linear-gradient(135deg, var(--accent-glow) 0%, rgba(var(--glass-bg-base), 0.14) 100%)',
                        border: '1px solid var(--accent-hex)',
                        boxShadow: '0 8px 24px -10px var(--accent-glow)',
                      }
                    : {
                        backgroundColor: 'rgba(var(--glass-border-base), 0.05)',
                        border:
                          '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                      }
                }
              >
                {/* Left Block Key Badge */}
                <span
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors'
                  )}
                  style={
                    isDone
                      ? {
                          backgroundColor: 'var(--accent-hex)',
                          color: '#0f172a',
                        }
                      : {
                          backgroundColor:
                            'rgba(var(--glass-border-base), 0.1)',
                          color: 'var(--text-primary)',
                        }
                  }
                >
                  {isDone ? <Check className="h-4 w-4" /> : block.key}
                </span>

                {/* Block Meta & Task */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="text-[11px] font-semibold text-[var(--text-primary)]">
                      {block.category}
                    </span>
                    <span className="tabular-nums-strict text-[10px] text-[var(--text-muted)]">
                      {block.durationLabel}
                    </span>
                    {isDone && (
                      <span
                        className="rounded-full px-1.5 py-0.5 text-[10px] font-semibold text-slate-950"
                        style={{ backgroundColor: 'var(--accent-hex)' }}
                      >
                        Done, nice
                      </span>
                    )}
                  </div>
                  <p
                    className={cn(
                      'mt-0.5 line-clamp-2 text-[11px] leading-snug',
                      isDone
                        ? 'text-[var(--text-muted)] line-through opacity-80'
                        : 'text-[var(--text-muted)]'
                    )}
                  >
                    {block.task}
                  </p>
                </div>

                {/* Right Cue Circle */}
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-transform duration-200 group-hover:translate-x-0.5"
                  style={
                    isDone
                      ? {
                          backgroundColor:
                            'rgba(var(--glass-border-base), 0.14)',
                          color: 'var(--accent-hex)',
                        }
                      : {
                          backgroundColor:
                            'rgba(var(--glass-border-base), 0.08)',
                          color: 'var(--text-muted)',
                        }
                  }
                >
                  {isDone ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <ArrowRight className="h-3.5 w-3.5" />
                  )}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Footer Plan Link */}
        <div className="pt-0.5 text-center">
          <Link
            href="/plan"
            onClick={onJumpToPlan}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
          >
            <span>Open full 31-day plan</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </GlassCard>
  );
}

export default SessionCard;
