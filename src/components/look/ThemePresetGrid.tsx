'use client';

import { motion } from 'framer-motion';
import { Check, Palette, Pipette } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { ACCENT_SWATCHES, THEME_PRESETS } from '@/data/themesData';
import type { ThemeSettings } from '@/types/dashboard';

export interface ThemePresetGridProps {
  theme: ThemeSettings;
  onSelectPreset: (themeId: string) => void;
  onSelectAccent: (hex: string) => void;
}

export function ThemePresetGrid({
  theme,
  onSelectPreset,
  onSelectAccent,
}: ThemePresetGridProps) {
  const activeHexLower = theme.accentHex.toLowerCase();
  const matchesPresetSwatch = ACCENT_SWATCHES.some(
    (swatch) => swatch.hex.toLowerCase() === activeHexLower
  );

  return (
    <GlassCard padding="md">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-xl"
            style={{
              backgroundColor: 'rgba(var(--glass-border-base), 0.09)',
              color: 'var(--accent-hex)',
            }}
          >
            <Palette className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
              Theme Moods
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Switch the entire cockpit aura instantly.
            </p>
          </div>
        </div>

        {/* Mood Presets Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {THEME_PRESETS.map((preset) => {
            const isSelected = theme.themeId === preset.id;

            return (
              <motion.button
                key={preset.id}
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelectPreset(preset.id)}
                aria-pressed={isSelected}
                className="group relative flex flex-col gap-2.5 rounded-2xl p-2.5 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-hex)]"
                style={{
                  backgroundColor: isSelected
                    ? 'rgba(var(--glass-border-base), 0.1)'
                    : 'rgba(var(--glass-border-base), 0.04)',
                  border: `1px solid ${
                    isSelected
                      ? 'var(--accent-hex)'
                      : 'rgba(var(--glass-border-base), var(--glass-border-alpha))'
                  }`,
                  boxShadow: isSelected
                    ? '0 8px 24px -10px var(--accent-glow)'
                    : undefined,
                }}
              >
                {/* Mini Bento Thumbnail */}
                <div
                  className="relative h-[84px] w-full overflow-hidden rounded-xl p-2"
                  style={{
                    backgroundColor: preset.canvasBg,
                    border: `1px solid rgba(${preset.cardBorder}, 0.18)`,
                  }}
                >
                  {/* Ambient Orbs */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-4 -top-5 h-20 w-20 rounded-full blur-xl"
                    style={{
                      backgroundColor: preset.ambientOrb1,
                      opacity: preset.isLight ? 0.72 : 0.65,
                    }}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-4 top-2 h-20 w-20 rounded-full blur-xl"
                    style={{
                      backgroundColor: preset.ambientOrb2,
                      opacity: preset.isLight ? 0.68 : 0.6,
                    }}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-5 left-6 h-16 w-24 rounded-full blur-xl"
                    style={{
                      backgroundColor: preset.ambientOrb3,
                      opacity: preset.isLight ? 0.65 : 0.55,
                    }}
                  />

                  {/* Tiny Frosted Bento Preview */}
                  <div className="relative z-10 flex h-full gap-1.5">
                    <div
                      className="flex flex-1 flex-col justify-between rounded-lg p-1.5 backdrop-blur-sm"
                      style={{
                        backgroundColor: `rgba(${preset.cardBgBase}, ${preset.isLight ? 0.65 : 0.14})`,
                        border: `1px solid rgba(${preset.cardBorder}, 0.22)`,
                      }}
                    >
                      <span
                        className="h-1.5 w-8 rounded-full"
                        style={{
                          backgroundColor: preset.textPrimary,
                          opacity: 0.7,
                        }}
                      />
                      <span
                        className="h-2 w-full rounded-full"
                        style={{
                          backgroundColor: preset.defaultAccent,
                        }}
                      />
                    </div>
                    <div
                      className="flex w-[42%] flex-col justify-between rounded-lg p-1.5 backdrop-blur-sm"
                      style={{
                        backgroundColor: `rgba(${preset.cardBgBase}, ${preset.isLight ? 0.6 : 0.11})`,
                        border: `1px solid rgba(${preset.cardBorder}, 0.2)`,
                      }}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full"
                        style={{
                          backgroundColor: preset.defaultAccent,
                          boxShadow: `0 0 10px ${preset.defaultAccent}`,
                        }}
                      />
                      <span
                        className="h-1 w-full rounded-full"
                        style={{
                          backgroundColor: preset.textMuted,
                          opacity: 0.55,
                        }}
                      />
                    </div>
                  </div>

                  {/* Active Checkmark Badge */}
                  {isSelected && (
                    <span
                      className="absolute right-1.5 top-1.5 z-20 flex h-5 w-5 items-center justify-center rounded-full shadow"
                      style={{
                        backgroundColor: 'var(--accent-hex)',
                        color: '#0f172a',
                      }}
                    >
                      <Check className="h-3 w-3 stroke-[2.8]" />
                    </span>
                  )}
                </div>

                {/* Preset Label */}
                <div className="space-y-0.5 px-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                      {preset.name}
                    </span>
                    {preset.isLight && (
                      <span
                        className="shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
                        style={{
                          backgroundColor:
                            'rgba(var(--glass-border-base), 0.12)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        Light
                      </span>
                    )}
                  </div>
                  <p className="line-clamp-1 text-[11px] text-[var(--text-muted)]">
                    {preset.subtitle}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Accent Swatches Row */}
        <div
          className="space-y-3 pt-4"
          style={{
            borderTop: '1px solid rgba(var(--glass-border-base), 0.08)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--text-primary)]">
              Accent Highlight
            </span>
            <span
              className="tabular-nums-strict rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--text-primary)]"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                border:
                  '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.9))',
              }}
            >
              {theme.accentHex.toUpperCase()}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {ACCENT_SWATCHES.map((swatch) => {
              const isSelected = swatch.hex.toLowerCase() === activeHexLower;

              return (
                <button
                  key={swatch.id}
                  type="button"
                  onClick={() => onSelectAccent(swatch.hex)}
                  title={swatch.name}
                  aria-label={swatch.name}
                  aria-pressed={isSelected}
                  className="relative flex h-9 w-9 items-center justify-center rounded-full transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)]"
                  style={{
                    backgroundColor: swatch.hex,
                    boxShadow: isSelected
                      ? `0 0 0 2px var(--bg-canvas), 0 0 0 4px ${swatch.hex}, 0 0 18px ${swatch.glowHex}`
                      : `0 4px 14px -6px ${swatch.glowHex}`,
                  }}
                >
                  {isSelected && (
                    <Check className="h-4 w-4 stroke-[2.8] text-slate-950" />
                  )}
                </button>
              );
            })}

            {/* 7th Custom Color Picker Button */}
            <label
              title="Pick custom accent color"
              className="relative flex h-9 w-9 cursor-pointer items-center justify-center overflow-hidden rounded-full transition-transform hover:scale-105 focus-within:ring-2 focus-within:ring-[var(--accent-hex)]"
              style={{
                background: matchesPresetSwatch
                  ? 'rgba(var(--glass-border-base), 0.1)'
                  : theme.accentHex,
                border: `1px solid ${
                  matchesPresetSwatch
                    ? 'rgba(var(--glass-border-base), 0.28)'
                    : 'var(--text-primary)'
                }`,
                boxShadow: !matchesPresetSwatch
                  ? '0 0 0 2px var(--bg-canvas), 0 0 0 4px var(--accent-hex)'
                  : undefined,
              }}
            >
              <Pipette
                className="h-4 w-4"
                style={{
                  color: matchesPresetSwatch
                    ? 'var(--text-primary)'
                    : '#0f172a',
                }}
              />
              <input
                type="color"
                value={theme.accentHex}
                onChange={(e) => onSelectAccent(e.target.value)}
                aria-label="Pick custom accent color"
                className="absolute inset-0 cursor-pointer opacity-0"
              />
            </label>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

export default ThemePresetGrid;
