'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Clock, Pause, Play, RotateCcw } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { cn } from '@/lib/utils';

export interface StudyHoursGaugeProps {
  date: string;
  hours: number;
  goalHours: number;
  bonusChecked: boolean;
  completedCount: number;
  onAdjust: (delta: number) => void;
  onSetHours: (hours: number) => void;
  onToggleBonus: () => void;
}

const ARC_RADIUS = 104;
const ARC_CX = 160;
const ARC_CY = 148;
const ARC_PATH = `M ${ARC_CX - ARC_RADIUS} ${ARC_CY} A ${ARC_RADIUS} ${ARC_RADIUS} 0 0 1 ${ARC_CX + ARC_RADIUS} ${ARC_CY}`;
const TICK_COUNT = 36;

const SEGMENT_LABELS = [
  { label: 'Low', angleDeg: 162 },
  { label: 'Fair', angleDeg: 118 },
  { label: 'Solid', angleDeg: 62 },
  { label: 'Locked In', angleDeg: 18 },
];

function getStatusLabel(pct: number): string {
  if (pct <= 0) return 'Ready to start';
  if (pct < 50) return 'Warming up';
  if (pct < 90) return 'Getting there';
  if (pct < 100) return 'Almost locked';
  return 'Locked in';
}

function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatHours(hours: number): string {
  return Number.isInteger(hours) ? `${hours}h` : `${hours.toFixed(1)}h`;
}

export function StudyHoursGauge({
  date,
  hours,
  goalHours,
  bonusChecked,
  completedCount,
  onAdjust,
  onSetHours,
  onToggleBonus,
}: StudyHoursGaugeProps) {
  const filterId = useId();
  const safeGoal = Math.max(goalHours, 1);
  const rawPct = Math.round((hours / safeGoal) * 100);
  const clampedRatio = Math.max(0, Math.min(1, hours / safeGoal));
  const statusLabel = getStatusLabel(rawPct);

  // Integrated Pomodoro Focus Timer
  const [modeMinutes, setModeMinutes] = useState<25 | 50>(25);
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  const secondsRef = useRef<number>(25 * 60);
  const onAdjustRef = useRef(onAdjust);
  const modeMinutesRef = useRef<25 | 50>(modeMinutes);

  useEffect(() => {
    onAdjustRef.current = onAdjust;
  }, [onAdjust]);

  useEffect(() => {
    modeMinutesRef.current = modeMinutes;
  }, [modeMinutes]);

  useEffect(() => {
    if (!isRunning) return;

    const timerId = window.setInterval(() => {
      const next = secondsRef.current - 1;
      if (next <= 0) {
        window.clearInterval(timerId);
        const completedDuration = modeMinutesRef.current;
        secondsRef.current = completedDuration * 60;
        setSecondsLeft(completedDuration * 60);
        setIsRunning(false);
        onAdjustRef.current(completedDuration === 50 ? 1 : 0.5);
        return;
      }
      secondsRef.current = next;
      setSecondsLeft(next);
    }, 1000);

    return () => {
      window.clearInterval(timerId);
    };
  }, [isRunning]);

  const handleSelectMode = (nextMode: 25 | 50) => {
    setIsRunning(false);
    setModeMinutes(nextMode);
    modeMinutesRef.current = nextMode;
    const total = nextMode * 60;
    secondsRef.current = total;
    setSecondsLeft(total);
  };

  const handleToggleTimer = () => {
    if (!isRunning && secondsRef.current <= 0) {
      const total = modeMinutes * 60;
      secondsRef.current = total;
      setSecondsLeft(total);
    }
    setIsRunning((prev) => !prev);
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    const total = modeMinutes * 60;
    secondsRef.current = total;
    setSecondsLeft(total);
  };

  return (
    <GlassCard
      glow={rawPct >= 100}
      padding="md"
      className="flex h-full flex-col"
    >
      <div
        className="flex h-full flex-col justify-between gap-4"
        data-date={date}
      >
        {/* Header Row */}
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
                <Clock className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                Study Hours
              </h2>
            </div>

            <span
              className="rounded-full px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)]"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.07)',
                border:
                  '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
              }}
            >
              Focus Gauge
            </span>
          </div>

          {/* Status Row */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium"
              style={{
                backgroundColor:
                  rawPct > 0
                    ? 'var(--accent-glow)'
                    : 'rgba(var(--glass-border-base), 0.07)',
                color:
                  rawPct > 0 ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  backgroundColor:
                    rawPct > 0
                      ? 'var(--accent-hex)'
                      : 'rgba(var(--glass-border-base), 0.35)',
                }}
              />
              {statusLabel}
            </span>

            <span className="tabular-nums-strict text-[var(--text-muted)]">
              Goal: {goalHours} hrs
            </span>
          </div>
        </div>

        {/* Semi-Circular Ticked Arc Gauge */}
        <div className="relative mx-auto w-full max-w-[320px]">
          <svg
            viewBox="0 0 320 185"
            className="h-auto w-full overflow-visible"
            role="img"
            aria-label={`${formatHours(hours)} logged out of ${goalHours} hours`}
          >
            <defs>
              <filter
                id={filterId}
                x="-25%"
                y="-25%"
                width="150%"
                height="150%"
              >
                <feGaussianBlur stdDeviation="4.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Outer Ticked Ring */}
            {Array.from({ length: TICK_COUNT }).map((_, index) => {
              const angleDeg = 180 - (index / (TICK_COUNT - 1)) * 180;
              const rad = (angleDeg * Math.PI) / 180;
              const isMajor = index % 9 === 0;
              const rInner = 117;
              const rOuter = isMajor ? 129 : 124;
              const x1 = ARC_CX + rInner * Math.cos(rad);
              const y1 = ARC_CY - rInner * Math.sin(rad);
              const x2 = ARC_CX + rOuter * Math.cos(rad);
              const y2 = ARC_CY - rOuter * Math.sin(rad);
              const tickThreshold = index / (TICK_COUNT - 1);
              const isLit = hours > 0 && tickThreshold <= clampedRatio;

              return (
                <line
                  key={index}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={
                    isLit
                      ? 'var(--accent-hex)'
                      : 'rgba(var(--glass-border-base), 0.24)'
                  }
                  strokeWidth={isMajor ? 2 : 1.25}
                  strokeLinecap="round"
                  opacity={isLit ? 0.92 : isMajor ? 0.72 : 0.45}
                />
              );
            })}

            {/* Subtle Outer Segment Labels */}
            {SEGMENT_LABELS.map((seg) => {
              const rad = (seg.angleDeg * Math.PI) / 180;
              const rLabel = 144;
              const x = ARC_CX + rLabel * Math.cos(rad);
              const y = ARC_CY - rLabel * Math.sin(rad);
              return (
                <text
                  key={seg.label}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="9.5"
                  fontWeight="500"
                  fill="var(--text-muted)"
                  opacity="0.82"
                >
                  {seg.label}
                </text>
              );
            })}

            {/* Background Track Arc */}
            <path
              d={ARC_PATH}
              fill="none"
              stroke="rgba(var(--glass-border-base), 0.14)"
              strokeWidth="16"
              strokeLinecap="round"
            />

            {/* Animated Progress Arc */}
            <motion.path
              d={ARC_PATH}
              fill="none"
              stroke="var(--accent-hex)"
              strokeWidth="16"
              strokeLinecap="round"
              filter={hours > 0 ? `url(#${filterId})` : undefined}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: clampedRatio }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            />

            {/* Center Readout */}
            <text
              x={ARC_CX}
              y={ARC_CY - 28}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="40"
              fontWeight="700"
              fill="var(--text-primary)"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {formatHours(hours)}
            </text>
            <text
              x={ARC_CX}
              y={ARC_CY + 4}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="12"
              fontWeight="500"
              fill="var(--text-muted)"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              / {goalHours}h goal
            </text>
          </svg>
        </div>

        {/* Adjust Hours Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => onAdjust(-0.5)}
            disabled={hours <= 0}
            className="tabular-nums-strict rounded-xl px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40"
            style={{
              backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
              border:
                '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
            }}
          >
            -0.5h
          </button>
          <button
            type="button"
            onClick={() => onAdjust(0.5)}
            className="tabular-nums-strict rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-950 transition-opacity hover:opacity-90"
            style={{
              backgroundColor: 'var(--accent-hex)',
              boxShadow: '0 6px 18px -6px var(--accent-glow)',
            }}
          >
            +0.5h
          </button>
          <button
            type="button"
            onClick={() => onAdjust(1)}
            className="tabular-nums-strict rounded-xl px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-opacity hover:opacity-85"
            style={{
              backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
              border:
                '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
            }}
          >
            +1h
          </button>
          {hours > 0 && (
            <button
              type="button"
              onClick={() => onSetHours(0)}
              className="rounded-xl px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.04)',
              }}
            >
              Reset
            </button>
          )}
        </div>

        {/* Inline Pomodoro Focus Timer */}
        <div
          className="flex items-center justify-between gap-2 rounded-2xl px-3 py-2"
          style={{
            backgroundColor: 'rgba(var(--glass-border-base), 0.05)',
            border:
              '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))',
          }}
        >
          <div className="flex items-center gap-1">
            {([25, 50] as const).map((mins) => {
              const active = modeMinutes === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => handleSelectMode(mins)}
                  className={cn(
                    'tabular-nums-strict rounded-lg px-2 py-1 text-[11px] font-medium transition-colors',
                    active
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  )}
                  style={
                    active
                      ? {
                          backgroundColor:
                            'rgba(var(--glass-border-base), 0.14)',
                        }
                      : undefined
                  }
                >
                  {mins}m
                </button>
              );
            })}
          </div>

          <span
            className="tabular-nums-strict text-sm font-semibold tracking-tight text-[var(--text-primary)]"
            aria-live="off"
          >
            {formatTimer(secondsLeft)}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleTimer}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-opacity hover:opacity-90"
              style={{
                backgroundColor: isRunning
                  ? 'var(--accent-hex)'
                  : 'rgba(var(--glass-border-base), 0.11)',
                color: isRunning ? '#0f172a' : 'var(--text-primary)',
              }}
            >
              {isRunning ? (
                <>
                  <Pause className="h-3 w-3" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" />
                  <span>Start</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleResetTimer}
              aria-label="Reset focus timer"
              className="flex h-6 w-6 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
              }}
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Bonus Checkbox + Completed Footer */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={onToggleBonus}
            aria-pressed={bonusChecked}
            className="flex w-full items-center gap-2.5 rounded-2xl px-3 py-2 text-left text-xs transition-colors"
            style={{
              backgroundColor: bonusChecked
                ? 'var(--accent-glow)'
                : 'rgba(var(--glass-border-base), 0.05)',
              border:
                '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.9))',
            }}
          >
            <span
              className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors"
              style={{
                backgroundColor: bonusChecked
                  ? 'var(--accent-hex)'
                  : 'transparent',
                borderColor: bonusChecked
                  ? 'var(--accent-hex)'
                  : 'rgba(var(--glass-border-base), 0.32)',
              }}
            >
              {bonusChecked && <Check className="h-2.5 w-2.5 text-slate-950" />}
            </span>
            <span
              className={cn(
                'truncate font-medium',
                bonusChecked
                  ? 'text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)]'
              )}
            >
              Phone away during morning Block A
            </span>
          </button>

          <p className="tabular-nums-strict text-center text-[11px] text-[var(--text-muted)]">
            Completed blocks today: {completedCount} / 4
          </p>
        </div>
      </div>
    </GlassCard>
  );
}

export default StudyHoursGauge;
