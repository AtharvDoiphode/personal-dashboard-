'use client';

import {
  ArrowDownRight,
  LayoutGrid,
  List,
  LocateFixed,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import type { StudyDay } from '@/types/dashboard';

export type PlanStatusFilter = 'ALL' | 'REMAINING' | 'PARTIAL' | 'COMPLETED';
export type PlanViewMode = 'detailed' | 'compact';

export interface PlanToolbarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  phaseFilter: StudyDay['phase'] | 'ALL';
  onPhaseChange: (p: StudyDay['phase'] | 'ALL') => void;
  statusFilter: PlanStatusFilter;
  onStatusChange: (s: PlanStatusFilter) => void;
  viewMode: PlanViewMode;
  onViewModeChange: (mode: PlanViewMode) => void;
  phaseCounts: Record<StudyDay['phase'], number>;
  matchingCount: number;
  hasActiveFilter: boolean;
  onResetFilters: () => void;
  onJumpActiveDay: () => void;
  onJumpNextIncomplete: () => void;
  activeDayNumber: number;
}

const PHASE_ORDER: StudyDay['phase'][] = [
  'Core Prep',
  'Revision Blitz',
  'Mock & Launch',
  'Warm-Up Rounds',
];

const STATUS_OPTIONS: { value: PlanStatusFilter; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'REMAINING', label: 'Remaining' },
  { value: 'PARTIAL', label: 'Partial' },
  { value: 'COMPLETED', label: 'Completed' },
];

export function PlanToolbar({
  searchQuery,
  onSearchChange,
  phaseFilter,
  onPhaseChange,
  statusFilter,
  onStatusChange,
  viewMode,
  onViewModeChange,
  phaseCounts,
  matchingCount,
  hasActiveFilter,
  onResetFilters,
  onJumpActiveDay,
  onJumpNextIncomplete,
  activeDayNumber,
}: PlanToolbarProps) {
  return (
    <GlassCard padding="md">
      <div className="space-y-3.5">
        {/* Row 1: Search + Count + Jump Buttons + View Toggle */}
        <div className="flex flex-col gap-2.5 xl:flex-row xl:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search days, DSA patterns, SQL, LLD, AWS, mocks..."
              aria-label="Search 31-day study plan"
              className="w-full rounded-2xl py-2.5 pl-10 pr-10 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)] sm:text-sm"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.07)',
                border:
                  '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
              }}
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                }}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className="tabular-nums-strict rounded-full px-3 py-1.5 text-xs font-medium text-[var(--text-muted)]"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
                border:
                  '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))',
              }}
            >
              {matchingCount} of 31 days
            </span>

            <button
              type="button"
              onClick={onJumpActiveDay}
              className="tabular-nums-strict inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                border:
                  '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
              }}
            >
              <LocateFixed className="h-3.5 w-3.5" />
              Jump to D{activeDayNumber}
            </button>

            <button
              type="button"
              onClick={onJumpNextIncomplete}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                border:
                  '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
              }}
            >
              <ArrowDownRight className="h-3.5 w-3.5" />
              Next incomplete
            </button>

            {/* Segmented View Mode Toggle */}
            <div
              className="inline-flex items-center rounded-xl p-0.5"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
                border:
                  '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.9))',
              }}
            >
              <button
                type="button"
                onClick={() => onViewModeChange('detailed')}
                aria-pressed={viewMode === 'detailed'}
                className="inline-flex items-center gap-1 rounded-[10px] px-2.5 py-1 text-xs font-medium transition-colors"
                style={{
                  backgroundColor:
                    viewMode === 'detailed'
                      ? 'var(--accent-glow)'
                      : 'transparent',
                  color:
                    viewMode === 'detailed'
                      ? 'var(--text-primary)'
                      : 'var(--text-muted)',
                }}
              >
                <List className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Detailed</span>
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('compact')}
                aria-pressed={viewMode === 'compact'}
                className="inline-flex items-center gap-1 rounded-[10px] px-2.5 py-1 text-xs font-medium transition-colors"
                style={{
                  backgroundColor:
                    viewMode === 'compact'
                      ? 'var(--accent-glow)'
                      : 'transparent',
                  color:
                    viewMode === 'compact'
                      ? 'var(--text-primary)'
                      : 'var(--text-muted)',
                }}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Compact Grid</span>
              </button>
            </div>
          </div>
        </div>

        {/* Row 2: Phase + Status + Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {/* Phase Pills */}
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => onPhaseChange('ALL')}
                aria-pressed={phaseFilter === 'ALL'}
                className="tabular-nums-strict rounded-full px-2.5 py-1 text-xs font-medium transition-colors"
                style={{
                  backgroundColor:
                    phaseFilter === 'ALL'
                      ? 'var(--accent-glow)'
                      : 'rgba(var(--glass-border-base), 0.05)',
                  border: `1px solid ${
                    phaseFilter === 'ALL'
                      ? 'var(--accent-hex)'
                      : 'rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))'
                  }`,
                  color:
                    phaseFilter === 'ALL'
                      ? 'var(--text-primary)'
                      : 'var(--text-muted)',
                }}
              >
                All (31)
              </button>

              {PHASE_ORDER.map((phase) => {
                const active = phaseFilter === phase;
                return (
                  <button
                    key={phase}
                    type="button"
                    onClick={() => onPhaseChange(phase)}
                    aria-pressed={active}
                    className="tabular-nums-strict rounded-full px-2.5 py-1 text-xs font-medium transition-colors"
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
                    {phase} ({phaseCounts[phase]})
                  </button>
                );
              })}
            </div>

            <span
              aria-hidden="true"
              className="hidden h-4 w-px sm:inline-block"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.16)',
              }}
            />

            {/* Status Pills */}
            <div className="flex flex-wrap items-center gap-1">
              {STATUS_OPTIONS.map((opt) => {
                const active = statusFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onStatusChange(opt.value)}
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
            </div>
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] transition-opacity hover:opacity-85"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.1)',
              }}
            >
              <RotateCcw className="h-3 w-3" />
              Reset filters
            </button>
          )}
        </div>
      </div>
    </GlassCard>
  );
}

export default PlanToolbar;
