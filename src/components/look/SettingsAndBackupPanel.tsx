'use client';

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Copy,
  DatabaseBackup,
  Download,
  Minus,
  Plus,
  Upload,
  UserCog,
} from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { THEME_PRESETS } from '@/data/themesData';
import { exportStateAsJson, parseImportedState } from '@/lib/storage';
import { cn } from '@/lib/utils';
import type {
  DashboardState,
  DsaLanguage,
  UserSettings,
} from '@/types/dashboard';

export interface SettingsAndBackupPanelProps {
  state: DashboardState;
  stats: {
    revisedTopics: number;
    totalTopics: number;
    unresolvedMissCount: number;
    activeChallengesCount: number;
  };
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onExportBackup: () => void;
  onImportState: (nextState: DashboardState) => void;
  onResetAll: () => void;
}

const LANGUAGES: DsaLanguage[] = ['Python', 'Java', 'C++'];

function countLoggedDays(state: DashboardState): number {
  let count = 0;
  for (const log of Object.values(state.dailyLogs)) {
    if (
      log.studyHours > 0 ||
      log.dsaProblems.length > 0 ||
      log.completedBlocks.length > 0 ||
      log.bonusChecked ||
      log.habitDone ||
      log.quickNotes.length > 0
    ) {
      count += 1;
    }
  }
  return count;
}

function countRevisedTopics(state: DashboardState): number {
  let count = 0;
  for (const entry of Object.values(state.topicProgress)) {
    if (entry.status === 'revised') {
      count += 1;
    }
  }
  return count;
}

export function SettingsAndBackupPanel({
  state,
  stats,
  onUpdateSettings,
  onExportBackup,
  onImportState,
  onResetAll,
}: SettingsAndBackupPanelProps) {
  const [savedVisible, setSavedVisible] = useState(false);
  const [dateError, setDateError] = useState<string | null>(null);

  const [downloadedFeedback, setDownloadedFeedback] = useState(false);
  const [copiedFeedback, setCopiedFeedback] = useState(false);
  const [clipboardError, setClipboardError] = useState<string | null>(null);

  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<DashboardState | null>(
    null
  );
  const [restoredFeedback, setRestoredFeedback] = useState(false);

  const [resetExpanded, setResetExpanded] = useState(false);
  const [confirmText, setConfirmText] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const savedTimerRef = useRef<number | null>(null);
  const downloadTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const restoreTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current !== null) {
        window.clearTimeout(savedTimerRef.current);
      }
      if (downloadTimerRef.current !== null) {
        window.clearTimeout(downloadTimerRef.current);
      }
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      if (restoreTimerRef.current !== null) {
        window.clearTimeout(restoreTimerRef.current);
      }
    };
  }, []);

  const flashSaved = () => {
    setSavedVisible(true);
    if (savedTimerRef.current !== null) {
      window.clearTimeout(savedTimerRef.current);
    }
    savedTimerRef.current = window.setTimeout(() => {
      setSavedVisible(false);
    }, 1500);
  };

  const applySettingsPatch = (patch: Partial<UserSettings>) => {
    onUpdateSettings(patch);
    flashSaved();
  };

  const { serializedJson, storageKb, loggedDaysCount } = useMemo(() => {
    const json = exportStateAsJson(state);
    const bytes = new Blob([json]).size;
    return {
      serializedJson: json,
      storageKb: (bytes / 1024).toFixed(1),
      loggedDaysCount: countLoggedDays(state),
    };
  }, [state]);

  const pendingSummary = useMemo(() => {
    if (!pendingImport) return null;
    const presetName =
      THEME_PRESETS.find((p) => p.id === pendingImport.theme.themeId)?.name ??
      pendingImport.theme.themeId;

    return {
      userName: pendingImport.settings.userName,
      revisedTopics: countRevisedTopics(pendingImport),
      loggedDays: countLoggedDays(pendingImport),
      missLogCount: pendingImport.missLog.length,
      presetName,
    };
  }, [pendingImport]);

  const handleStudyGoalChange = (raw: string) => {
    const num = Number(raw);
    if (!Number.isFinite(num)) return;
    const clamped = Math.max(1, Math.min(16, Math.round(num * 2) / 2));
    applySettingsPatch({ dailyStudyGoalHours: clamped });
  };

  const handleDsaGoalChange = (raw: string) => {
    const num = Number(raw);
    if (!Number.isFinite(num)) return;
    const clamped = Math.max(1, Math.min(20, Math.round(num)));
    applySettingsPatch({ dailyDsaGoal: clamped });
  };

  const handleStartDateChange = (nextStart: string) => {
    if (!nextStart) return;
    if (nextStart > state.settings.targetEndDate) {
      setDateError('Start date cannot be after target end date.');
      return;
    }
    setDateError(null);
    applySettingsPatch({ targetStartDate: nextStart });
  };

  const handleEndDateChange = (nextEnd: string) => {
    if (!nextEnd) return;
    if (nextEnd < state.settings.targetStartDate) {
      setDateError('End date cannot be earlier than start date.');
      return;
    }
    setDateError(null);
    applySettingsPatch({ targetEndDate: nextEnd });
  };

  const handleExport = () => {
    onExportBackup();
    setDownloadedFeedback(true);
    if (downloadTimerRef.current !== null) {
      window.clearTimeout(downloadTimerRef.current);
    }
    downloadTimerRef.current = window.setTimeout(() => {
      setDownloadedFeedback(false);
    }, 1800);
  };

  const handleCopyJson = async () => {
    setClipboardError(null);
    try {
      await navigator.clipboard.writeText(serializedJson);
      setCopiedFeedback(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedFeedback(false);
      }, 1800);
    } catch {
      setClipboardError('Clipboard blocked — use Export JSON instead.');
    }
  };

  const validateAndStageImport = (rawJson: string) => {
    setRestoredFeedback(false);
    const parsed = parseImportedState(rawJson);
    if (!parsed) {
      setPendingImport(null);
      setImportError(
        'Invalid backup file — expected a valid Personal Dashboard JSON export.'
      );
      return;
    }
    setImportError(null);
    setPendingImport(parsed);
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const content = await file.text();
      validateAndStageImport(content);
    } catch {
      setImportError('Could not read the selected file.');
    }
  };

  const handleConfirmRestore = () => {
    if (!pendingImport) return;
    onImportState(pendingImport);
    setPendingImport(null);
    setPasteText('');
    setPasteOpen(false);
    setImportError(null);
    setRestoredFeedback(true);
    if (restoreTimerRef.current !== null) {
      window.clearTimeout(restoreTimerRef.current);
    }
    restoreTimerRef.current = window.setTimeout(() => {
      setRestoredFeedback(false);
    }, 2400);
  };

  const canPermanentlyReset = confirmText.trim().toUpperCase() === 'RESET';

  const handlePermanentReset = () => {
    if (!canPermanentlyReset) return;
    onResetAll();
    setConfirmText('');
    setResetExpanded(false);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* CARD A: Profile & Prep Goals */}
      <GlassCard padding="md">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.09)',
                  color: 'var(--accent-hex)',
                }}
              >
                <UserCog className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                Profile &amp; Prep Goals
              </h2>
            </div>

            {savedVisible && (
              <span
                role="status"
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)]"
                style={{
                  backgroundColor: 'var(--accent-glow)',
                  border: '1px solid var(--accent-hex)',
                }}
              >
                <Check
                  className="h-3 w-3"
                  style={{ color: 'var(--accent-hex)' }}
                />
                Saved
              </span>
            )}
          </div>

          <div className="space-y-3">
            {/* Display Name */}
            <div className="space-y-1">
              <label
                htmlFor="settings-display-name"
                className="text-[11px] font-medium text-[var(--text-muted)]"
              >
                Display Name
              </label>
              <input
                id="settings-display-name"
                type="text"
                value={state.settings.userName}
                onChange={(e) =>
                  applySettingsPatch({ userName: e.target.value })
                }
                placeholder="Your name"
                className="w-full rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)] sm:text-sm"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.07)',
                  border:
                    '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                }}
              />
            </div>

            {/* Primary DSA Language */}
            <div className="space-y-1">
              <span className="block text-[11px] font-medium text-[var(--text-muted)]">
                Primary DSA Language
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {LANGUAGES.map((lang) => {
                  const active = state.settings.primaryLanguage === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() =>
                        applySettingsPatch({ primaryLanguage: lang })
                      }
                      aria-pressed={active}
                      className="rounded-xl px-2 py-2 text-xs font-semibold transition-colors"
                      style={{
                        backgroundColor: active
                          ? 'var(--accent-glow)'
                          : 'rgba(var(--glass-border-base), 0.06)',
                        border: `1px solid ${
                          active
                            ? 'var(--accent-hex)'
                            : 'rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.9))'
                        }`,
                        color: active
                          ? 'var(--text-primary)'
                          : 'var(--text-muted)',
                      }}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Daily Study & DSA Goals */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="settings-study-goal"
                  className="text-[11px] font-medium text-[var(--text-muted)]"
                >
                  Daily Study (hrs)
                </label>
                <input
                  id="settings-study-goal"
                  type="number"
                  min={1}
                  max={16}
                  step={0.5}
                  value={state.settings.dailyStudyGoalHours}
                  onChange={(e) => handleStudyGoalChange(e.target.value)}
                  className="tabular-nums-strict w-full rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)] sm:text-sm"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.07)',
                    border:
                      '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                  }}
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="settings-dsa-goal"
                  className="text-[11px] font-medium text-[var(--text-muted)]"
                >
                  Daily DSA Goal
                </label>
                <input
                  id="settings-dsa-goal"
                  type="number"
                  min={1}
                  max={20}
                  step={1}
                  value={state.settings.dailyDsaGoal}
                  onChange={(e) => handleDsaGoalChange(e.target.value)}
                  className="tabular-nums-strict w-full rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)] sm:text-sm"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.07)',
                    border:
                      '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                  }}
                />
              </div>
            </div>

            {/* Target Interview Window */}
            <div className="space-y-1.5">
              <span className="block text-[11px] font-medium text-[var(--text-muted)]">
                Target Interview Window
              </span>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="date"
                  aria-label="Target start date"
                  value={state.settings.targetStartDate}
                  onChange={(e) => handleStartDateChange(e.target.value)}
                  className="tabular-nums-strict w-full rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)]"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.07)',
                    border:
                      '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                  }}
                />
                <input
                  type="date"
                  aria-label="Target end date"
                  value={state.settings.targetEndDate}
                  onChange={(e) => handleEndDateChange(e.target.value)}
                  className="tabular-nums-strict w-full rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)]"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.07)',
                    border:
                      '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                  }}
                />
              </div>
              {dateError && (
                <p role="alert" className="text-[11px] text-[#FDA4AF]">
                  {dateError}
                </p>
              )}
            </div>

            {/* Weekly Habit Label & Target Days */}
            <div className="space-y-1">
              <label
                htmlFor="settings-habit-label"
                className="text-[11px] font-medium text-[var(--text-muted)]"
              >
                Weekly Habit Label
              </label>
              <input
                id="settings-habit-label"
                type="text"
                value={state.settings.weeklyHabitLabel}
                onChange={(e) =>
                  applySettingsPatch({ weeklyHabitLabel: e.target.value })
                }
                placeholder="e.g. Deep Work (90m, no distractions)"
                className="w-full rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)] sm:text-sm"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.07)',
                  border:
                    '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                }}
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-xs font-medium text-[var(--text-muted)]">
                Weekly Target Days
              </span>
              <div
                className="inline-flex items-center rounded-xl p-0.5"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
                  border:
                    '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))',
                }}
              >
                <button
                  type="button"
                  disabled={state.settings.weeklyHabitTargetDays <= 1}
                  onClick={() =>
                    applySettingsPatch({
                      weeklyHabitTargetDays: Math.max(
                        1,
                        state.settings.weeklyHabitTargetDays - 1
                      ),
                    })
                  }
                  aria-label="Decrease weekly target days"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-35"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="tabular-nums-strict min-w-[44px] text-center text-xs font-semibold text-[var(--text-primary)]">
                  {state.settings.weeklyHabitTargetDays} / 7
                </span>
                <button
                  type="button"
                  disabled={state.settings.weeklyHabitTargetDays >= 7}
                  onClick={() =>
                    applySettingsPatch({
                      weeklyHabitTargetDays: Math.min(
                        7,
                        state.settings.weeklyHabitTargetDays + 1
                      ),
                    })
                  }
                  aria-label="Increase weekly target days"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-35"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* CARD B: Data Backup & Restore */}
      <GlassCard padding="md">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.09)',
                  color: 'var(--accent-hex)',
                }}
              >
                <DatabaseBackup className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                Backup &amp; Restore
              </h2>
            </div>

            <span
              className="tabular-nums-strict rounded-full px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-muted)]"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
              }}
            >
              {storageKb} KB local
            </span>
          </div>

          <p className="tabular-nums-strict text-xs leading-relaxed text-[var(--text-muted)]">
            {stats.revisedTopics} revised topics · {loggedDaysCount} logged days
            · {state.missLog.length} miss entries ·{' '}
            {stats.activeChallengesCount} active sprints
          </p>

          {/* Primary Backup Actions */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-950 transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--accent-hex)',
                boxShadow: '0 6px 18px -6px var(--accent-glow)',
              }}
            >
              {downloadedFeedback ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Downloaded
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" />
                  Export JSON
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-opacity hover:opacity-85"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                border:
                  '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
              }}
            >
              {copiedFeedback ? (
                <>
                  <Check
                    className="h-3.5 w-3.5"
                    style={{ color: 'var(--accent-hex)' }}
                  />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy JSON
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-opacity hover:opacity-85"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                border:
                  '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
              }}
            >
              <Upload className="h-3.5 w-3.5" />
              Import JSON file
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {clipboardError && (
            <p className="text-[11px] text-[#FDA4AF]" role="alert">
              {clipboardError}
            </p>
          )}

          {restoredFeedback && (
            <div
              role="status"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
              style={{
                backgroundColor: 'var(--accent-glow)',
                border: '1px solid var(--accent-hex)',
              }}
            >
              <Check
                className="h-3.5 w-3.5"
                style={{ color: 'var(--accent-hex)' }}
              />
              Backup restored
            </div>
          )}

          {/* Collapsible Paste JSON Option */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => setPasteOpen((prev) => !prev)}
              aria-expanded={pasteOpen}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
            >
              <span>Paste JSON instead</span>
              <ChevronDown
                className={cn(
                  'h-3.5 w-3.5 transition-transform duration-200',
                  pasteOpen && 'rotate-180'
                )}
              />
            </button>

            {pasteOpen && (
              <div className="space-y-2">
                <textarea
                  rows={4}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder='{"version": 1, "settings": { ... }}'
                  className="w-full resize-y rounded-xl px-3 py-2 font-mono text-[11px] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)]"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
                    border:
                      '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                  }}
                />
                <button
                  type="button"
                  disabled={pasteText.trim().length === 0}
                  onClick={() => validateAndStageImport(pasteText)}
                  className="rounded-xl px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.1)',
                    border:
                      '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                  }}
                >
                  Validate JSON
                </button>
              </div>
            )}
          </div>

          {/* Import Error Banner */}
          {importError && (
            <div
              role="alert"
              className="rounded-2xl px-3 py-2.5 text-xs text-[#FDA4AF]"
              style={{
                backgroundColor: 'rgba(251, 113, 133, 0.14)',
                border: '1px solid rgba(251, 113, 133, 0.42)',
              }}
            >
              {importError}
            </div>
          )}

          {/* Preview-Before-Restore Confirmation Banner */}
          {pendingSummary && (
            <div
              className="space-y-2.5 rounded-2xl p-3.5"
              style={{
                backgroundColor: 'var(--accent-glow)',
                border: '1px solid var(--accent-hex)',
              }}
            >
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Ready to restore backup
                </p>
                <p className="tabular-nums-strict text-[11px] leading-relaxed text-[var(--text-primary)]/90">
                  User: <strong>{pendingSummary.userName}</strong> ·{' '}
                  {pendingSummary.revisedTopics} revised topics ·{' '}
                  {pendingSummary.loggedDays} logged days ·{' '}
                  {pendingSummary.missLogCount} miss entries · Theme:{' '}
                  <strong>{pendingSummary.presetName}</strong>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleConfirmRestore}
                  className="rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-950 transition-opacity hover:opacity-90"
                  style={{ backgroundColor: 'var(--accent-hex)' }}
                >
                  Confirm restore
                </button>
                <button
                  type="button"
                  onClick={() => setPendingImport(null)}
                  className="rounded-xl px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-opacity hover:opacity-85"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.14)',
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </GlassCard>

      {/* CARD C: Danger Zone */}
      <div
        className="rounded-[24px]"
        style={{
          border: '1px solid rgba(251, 113, 133, 0.34)',
        }}
      >
        <GlassCard padding="md">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: 'rgba(251, 113, 133, 0.14)',
                  color: '#FB7185',
                }}
              >
                <AlertTriangle className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                Reset All Data
              </h2>
            </div>

            <p className="text-xs leading-relaxed text-[var(--text-muted)]">
              Clears local topic progress, daily logs, miss log, challenges, and
              custom settings in this browser. Export a JSON backup first.
            </p>

            {!resetExpanded ? (
              <button
                type="button"
                onClick={() => setResetExpanded(true)}
                className="rounded-xl px-3.5 py-2 text-xs font-semibold transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: 'rgba(251, 113, 133, 0.16)',
                  border: '1px solid rgba(251, 113, 133, 0.42)',
                  color: '#FDA4AF',
                }}
              >
                Reset all progress
              </button>
            ) : (
              <div className="space-y-2.5 pt-1">
                <input
                  type="text"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder="Type RESET to confirm"
                  aria-label="Type RESET to confirm permanent data wipe"
                  className="w-full rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[#FB7185]"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.07)',
                    border: '1px solid rgba(251, 113, 133, 0.45)',
                  }}
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!canPermanentlyReset}
                    onClick={handlePermanentReset}
                    className="rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                    style={{
                      backgroundColor: '#FB7185',
                      color: '#0f172a',
                    }}
                  >
                    Permanently reset
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setResetExpanded(false);
                      setConfirmText('');
                    }}
                    className="rounded-xl px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    style={{
                      backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

export default SettingsAndBackupPanel;
