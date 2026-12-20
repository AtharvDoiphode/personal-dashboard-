'use client';

import type { RefObject } from 'react';
import {
  ChevronsDownUp,
  ChevronsUpDown,
  FileText,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import type { Priority, TopicStatus } from '@/types/dashboard';

export interface SyllabusFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  priorityFilter: Priority | 'ALL';
  onPriorityChange: (p: Priority | 'ALL') => void;
  statusFilter: TopicStatus | 'ALL';
  onStatusChange: (s: TopicStatus | 'ALL') => void;
  notesOnly: boolean;
  onToggleNotesOnly: () => void;
  matchingCount: number;
  totalCount: number;
  allExpanded: boolean;
  onToggleExpandAll: () => void;
  onResetFilters: () => void;
  hasActiveFilter: boolean;
  searchInputRef: RefObject<HTMLInputElement | null>;
}

const PRIORITY_OPTIONS: { value: Priority | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'P0', label: 'P0 Core' },
  { value: 'P1', label: 'P1 Hands-On' },
  { value: 'P2', label: 'P2 Overview' },
];

const STATUS_OPTIONS: { value: TopicStatus | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'All Status' },
  { value: 'not_started', label: 'Not Started' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'revised', label: 'Revised' },
];

export function SyllabusFilters({
  searchQuery,
  onSearchChange,
  priorityFilter,
  onPriorityChange,
  statusFilter,
  onStatusChange,
  notesOnly,
  onToggleNotesOnly,
  matchingCount,
  totalCount,
  allExpanded,
  onToggleExpandAll,
  onResetFilters,
  hasActiveFilter,
  searchInputRef,
}: SyllabusFiltersProps) {
  return (
    <GlassCard padding="md">
      <div className="space-y-3.5">
        {/* Row 1: Search + Result Count + Expand/Collapse */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search 339 topics, SQL commands, patterns... (press /)"
              aria-label="Search syllabus topics"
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

          <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
            <span
              className="tabular-nums-strict rounded-full px-3 py-1.5 text-xs font-medium text-[var(--text-muted)]"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
                border:
                  '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))',
              }}
            >
              {matchingCount} of {totalCount} topics
            </span>

            <button
              type="button"
              onClick={onToggleExpandAll}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                border:
                  '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
              }}
            >
              {allExpanded ? (
                <>
                  <ChevronsDownUp className="h-3.5 w-3.5" />
                  <span>Collapse all</span>
                </>
              ) : (
                <>
                  <ChevronsUpDown className="h-3.5 w-3.5" />
                  <span>Expand all</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Row 2: Priority + Status + Notes Toggle + Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {/* Priority Pills */}
            <div className="flex flex-wrap items-center gap-1">
              {PRIORITY_OPTIONS.map((opt) => {
                const active = priorityFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onPriorityChange(opt.value)}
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

            <span
              aria-hidden="true"
              className="hidden h-4 w-px sm:inline-block"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.16)',
              }}
            />

            {/* With Notes Toggle */}
            <button
              type="button"
              onClick={onToggleNotesOnly}
              aria-pressed={notesOnly}
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors"
              style={{
                backgroundColor: notesOnly
                  ? 'var(--accent-glow)'
                  : 'rgba(var(--glass-border-base), 0.05)',
                border: `1px solid ${
                  notesOnly
                    ? 'var(--accent-hex)'
                    : 'rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))'
                }`,
                color: notesOnly ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              <FileText className="h-3 w-3" />
              With Notes
            </button>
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

export default SyllabusFilters;
