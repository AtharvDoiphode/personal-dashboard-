'use client';

import { motion } from 'framer-motion';
import {
  BookOpenCheck,
  Code2,
  Palette,
  Sparkles,
  Target,
} from 'lucide-react';
import { GlassSlidersPanel } from '@/components/look/GlassSlidersPanel';
import { SettingsAndBackupPanel } from '@/components/look/SettingsAndBackupPanel';
import { ThemePresetGrid } from '@/components/look/ThemePresetGrid';
import { GlassCard } from '@/components/ui/GlassCard';
import { ProgressPill } from '@/components/ui/ProgressPill';
import { useDashboard } from '@/context/DashboardContext';

function LookSkeleton() {
  return (
    <div className="space-y-5">
      <div className="glass-panel h-[168px] animate-pulse rounded-[24px]" />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="glass-panel h-[380px] animate-pulse rounded-[24px]" />
          <div className="glass-panel h-[340px] animate-pulse rounded-[24px]" />
        </div>
        <div className="space-y-5 lg:col-span-5">
          <div className="glass-panel h-[360px] animate-pulse rounded-[24px]" />
          <div className="glass-panel h-[210px] animate-pulse rounded-[24px]" />
          <div className="glass-panel h-[140px] animate-pulse rounded-[24px]" />
        </div>
      </div>
    </div>
  );
}

export default function LookPage() {
  const {
    state,
    hydrated,
    activeTheme,
    stats,
    selectThemePreset,
    updateTheme,
    resetTheme,
    updateSettings,
    exportBackup,
    importState,
    resetAllData,
  } = useDashboard();

  if (!hydrated) {
    return <LookSkeleton />;
  }

  return (
    <div className="space-y-5">
      {/* Hero Header Card */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <GlassCard glow padding="lg">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-1.5">
              <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                Look &amp; Settings
              </h1>
              <p className="text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                Tune frosted-glass surfaces, pick your accent glow, manage prep
                targets, and safeguard local progress.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <ProgressPill
                label="Active Mood"
                value={activeTheme.name}
                icon={<Palette className="h-3.5 w-3.5" />}
                accent
              />
              <ProgressPill
                label="Surface"
                value={activeTheme.isLight ? 'Light Frost' : 'Dark Glass'}
                icon={<Sparkles className="h-3.5 w-3.5" />}
              />
              <ProgressPill
                label="Daily Goal"
                value={`${state.settings.dailyStudyGoalHours}h · ${state.settings.dailyDsaGoal} DSA`}
                icon={<Target className="h-3.5 w-3.5" />}
              />
              <ProgressPill
                label="Language"
                value={state.settings.primaryLanguage}
                icon={<Code2 className="h-3.5 w-3.5" />}
              />
              <ProgressPill
                label="Revised"
                value={`${stats.revisedTopics}/${stats.totalTopics}`}
                percent={stats.overallPct}
                icon={<BookOpenCheck className="h-3.5 w-3.5" />}
              />
            </div>
          </div>
        </GlassCard>
      </motion.section>

      {/* Responsive Bento Grid */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.34, delay: 0.06, ease: 'easeOut' }}
        className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12"
      >
        {/* Left Column: Themes + Glass Sliders */}
        <div className="flex flex-col gap-5 lg:col-span-7">
          <ThemePresetGrid
            theme={state.theme}
            onSelectPreset={selectThemePreset}
            onSelectAccent={(hex) => updateTheme({ accentHex: hex })}
          />

          <GlassSlidersPanel
            theme={state.theme}
            activeTheme={activeTheme}
            onUpdateTheme={updateTheme}
            onResetTheme={resetTheme}
          />
        </div>

        {/* Right Column: Settings, Backup & Danger Zone */}
        <div className="lg:col-span-5">
          <SettingsAndBackupPanel
            state={state}
            stats={{
              revisedTopics: stats.revisedTopics,
              totalTopics: stats.totalTopics,
              unresolvedMissCount: stats.unresolvedMissCount,
              activeChallengesCount: stats.activeChallengesCount,
            }}
            onUpdateSettings={updateSettings}
            onExportBackup={exportBackup}
            onImportState={importState}
            onResetAll={resetAllData}
          />
        </div>
      </motion.section>

      {/* Persistence Footer Note */}
      <footer className="px-2 pb-2 text-center text-[11px] text-[var(--text-muted)]">
        All changes save automatically to browser localStorage — export a JSON
        backup before clearing browser storage or switching laptops.
      </footer>
    </div>
  );
}
