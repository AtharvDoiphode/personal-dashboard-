'use client';

import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import type { ThemePreset, ThemeSettings } from '@/types/dashboard';

export interface GlassSlidersPanelProps {
  theme: ThemeSettings;
  activeTheme: ThemePreset;
  onUpdateTheme: (patch: Partial<ThemeSettings>) => void;
  onResetTheme: () => void;
}

export function GlassSlidersPanel({
  theme,
  activeTheme,
  onUpdateTheme,
  onResetTheme,
}: GlassSlidersPanelProps) {
  return (
    <GlassCard padding="md">
      <div className="space-y-5">
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-xl"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.09)',
                color: 'var(--accent-hex)',
              }}
            >
              <SlidersHorizontal className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                Glass &amp; Glow Tuning
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Adjust translucency, blur depth, borders, and ambient glow.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onResetTheme}
            className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
            style={{
              backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
              border:
                '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.9))',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset theme
          </button>
        </div>

        {/* 4 Live Surface Sliders */}
        <div className="space-y-4">
          {/* Glass Opacity */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="slider-glass-opacity"
                className="font-medium text-[var(--text-primary)]"
              >
                Glass Opacity
              </label>
              <span
                className="tabular-nums-strict rounded-full px-2 py-0.5 text-[11px] font-semibold text-[var(--text-primary)]"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                }}
              >
                {Math.round(theme.glassOpacity * 100)}%
              </span>
            </div>
            <input
              id="slider-glass-opacity"
              type="range"
              min={0.03}
              max={0.24}
              step={0.01}
              value={theme.glassOpacity}
              onChange={(e) =>
                onUpdateTheme({ glassOpacity: Number(e.target.value) })
              }
              className="h-2 w-full cursor-pointer rounded-full"
              style={{ accentColor: 'var(--accent-hex)' }}
            />
          </div>

          {/* Backdrop Blur */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="slider-backdrop-blur"
                className="font-medium text-[var(--text-primary)]"
              >
                Backdrop Blur
              </label>
              <span
                className="tabular-nums-strict rounded-full px-2 py-0.5 text-[11px] font-semibold text-[var(--text-primary)]"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                }}
              >
                {theme.backdropBlur}px
              </span>
            </div>
            <input
              id="slider-backdrop-blur"
              type="range"
              min={0}
              max={40}
              step={1}
              value={theme.backdropBlur}
              onChange={(e) =>
                onUpdateTheme({ backdropBlur: Number(e.target.value) })
              }
              className="h-2 w-full cursor-pointer rounded-full"
              style={{ accentColor: 'var(--accent-hex)' }}
            />
          </div>

          {/* Border Brightness */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="slider-border-brightness"
                className="font-medium text-[var(--text-primary)]"
              >
                Border Brightness
              </label>
              <span
                className="tabular-nums-strict rounded-full px-2 py-0.5 text-[11px] font-semibold text-[var(--text-primary)]"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                }}
              >
                {Math.round(theme.borderBrightness * 100)}%
              </span>
            </div>
            <input
              id="slider-border-brightness"
              type="range"
              min={0.04}
              max={0.38}
              step={0.01}
              value={theme.borderBrightness}
              onChange={(e) =>
                onUpdateTheme({ borderBrightness: Number(e.target.value) })
              }
              className="h-2 w-full cursor-pointer rounded-full"
              style={{ accentColor: 'var(--accent-hex)' }}
            />
          </div>

          {/* Ambient Glow */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="slider-ambient-glow"
                className="font-medium text-[var(--text-primary)]"
              >
                Ambient Glow
              </label>
              <span
                className="tabular-nums-strict rounded-full px-2 py-0.5 text-[11px] font-semibold text-[var(--text-primary)]"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                }}
              >
                {Math.round(theme.glowIntensity * 100)}%
              </span>
            </div>
            <input
              id="slider-ambient-glow"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={theme.glowIntensity}
              onChange={(e) =>
                onUpdateTheme({ glowIntensity: Number(e.target.value) })
              }
              className="h-2 w-full cursor-pointer rounded-full"
              style={{ accentColor: 'var(--accent-hex)' }}
            />
          </div>
        </div>

        {/* Reduced Motion Switch */}
        <div
          className="flex items-center justify-between gap-3 rounded-2xl px-3.5 py-3"
          style={{
            backgroundColor: 'rgba(var(--glass-border-base), 0.04)',
            border:
              '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))',
          }}
        >
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              Reduced Motion
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              Disables orb drift and softens transitions
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={theme.reducedMotion}
            aria-label="Toggle reduced motion"
            onClick={() =>
              onUpdateTheme({ reducedMotion: !theme.reducedMotion })
            }
            className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-hex)]"
            style={{
              backgroundColor: theme.reducedMotion
                ? 'var(--accent-hex)'
                : 'rgba(var(--glass-border-base), 0.18)',
            }}
          >
            <span
              className="inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200"
              style={{
                transform: theme.reducedMotion
                  ? 'translateX(24px)'
                  : 'translateX(4px)',
              }}
            />
          </button>
        </div>

        {/* Live Glass Sample Preview */}
        <div
          className="relative overflow-hidden rounded-2xl p-4"
          style={{
            backgroundColor: activeTheme.canvasBg,
            border:
              '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
          }}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-8 -top-10 h-36 w-36 rounded-full blur-3xl"
            style={{
              backgroundColor: activeTheme.ambientOrb1,
              opacity: Math.max(0.15, theme.glowIntensity * 0.78),
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 right-2 h-36 w-40 rounded-full blur-3xl"
            style={{
              backgroundColor: activeTheme.ambientOrb2,
              opacity: Math.max(0.15, theme.glowIntensity * 0.72),
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
            style={{
              backgroundColor: activeTheme.ambientOrb3,
              opacity: Math.max(0.1, theme.glowIntensity * 0.55),
            }}
          />

          <div className="glass-panel relative z-10 space-y-2.5 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Live Glass Preview
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {activeTheme.name} surface &amp; contrast sample
                </p>
              </div>
              <span
                className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold text-slate-950"
                style={{ backgroundColor: 'var(--accent-hex)' }}
              >
                Done, nice
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[var(--text-muted)]">
                  Daily sprint rhythm
                </span>
                <span
                  className="tabular-nums-strict font-semibold"
                  style={{ color: 'var(--accent-hex)' }}
                >
                  72%
                </span>
              </div>
              <div
                className="h-1.5 w-full overflow-hidden rounded-full"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.14)',
                }}
              >
                <div
                  className="h-full w-[72%] rounded-full"
                  style={{ backgroundColor: 'var(--accent-hex)' }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

export default GlassSlidersPanel;
