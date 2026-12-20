'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface ProgressPillProps {
  label: string;
  value: string;
  percent?: number;
  icon?: ReactNode;
  accent?: boolean;
  className?: string;
}

export function ProgressPill({
  label,
  value,
  percent,
  icon,
  accent = false,
  className,
}: ProgressPillProps) {
  const clampedPct =
    percent === undefined ? undefined : Math.max(0, Math.min(100, percent));

  return (
    <div
      className={cn(
        'glass-panel relative inline-flex items-center gap-2 overflow-hidden rounded-full px-3.5 py-1.5 text-xs',
        accent && 'accent-pill-glow',
        className
      )}
    >
      {icon && (
        <span
          className="flex shrink-0 items-center"
          style={accent ? { color: 'var(--accent-hex)' } : undefined}
        >
          {icon}
        </span>
      )}
      <span className="truncate text-[var(--text-muted)]">{label}</span>
      <span
        className="tabular-nums-strict font-semibold"
        style={{
          color: accent ? 'var(--accent-hex)' : 'var(--text-primary)',
        }}
      >
        {value}
      </span>

      {clampedPct !== undefined && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px]"
          style={{
            backgroundColor:
              'rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.9))',
          }}
        >
          <div
            className="h-full transition-[width] duration-300 ease-out"
            style={{
              width: `${clampedPct}%`,
              backgroundColor: 'var(--accent-hex)',
            }}
          />
        </div>
      )}
    </div>
  );
}

export default ProgressPill;
