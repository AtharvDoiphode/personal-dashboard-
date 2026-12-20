import { format } from 'date-fns';
import { DEFAULT_THEME_SETTINGS } from '@/data/themesData';
import type { DailyLogEntry, DashboardState } from '@/types/dashboard';

export const STORAGE_KEY = 'personal_dashboard_sde2027_v1';

const CURRENT_STATE_VERSION = 1;

export function getTodayKey(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function createEmptyDailyLog(date: string): DailyLogEntry {
  return {
    date,
    studyHours: 0,
    dsaProblems: [],
    completedBlocks: [],
    bonusChecked: false,
    habitDone: false,
    quickNotes: [],
  };
}

export function createInitialState(): DashboardState {
  return {
    version: CURRENT_STATE_VERSION,
    settings: {
      userName: 'Atharv',
      targetStartDate: '2027-01-15',
      targetEndDate: '2027-01-20',
      dailyStudyGoalHours: 8,
      dailyDsaGoal: 5,
      primaryLanguage: 'Python',
      weeklyHabitLabel: 'Deep Work (90m, no distractions)',
      weeklyHabitTargetDays: 6,
    },
    theme: { ...DEFAULT_THEME_SETTINGS },
    topicProgress: {},
    dailyLogs: {},
    missLog: [],
    challenges: {
      'dsa-26-sprint': {
        challengeId: 'dsa-26-sprint',
        active: true,
        startDate: '2026-12-21',
        completedDates: [],
        jokerUsedDates: [],
        finished: false,
      },
      'miss-log-21': {
        challengeId: 'miss-log-21',
        active: true,
        startDate: '2026-12-21',
        completedDates: [],
        jokerUsedDates: [],
        finished: false,
      },
    },
    activeDayOverride: null,
    lastUpdated: new Date().toISOString(),
  };
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function mergeWithDefaults(parsed: Partial<DashboardState>): DashboardState {
  const initial = createInitialState();
  return {
    ...initial,
    ...parsed,
    version:
      typeof parsed.version === 'number' ? parsed.version : initial.version,
    settings: {
      ...initial.settings,
      ...(isPlainRecord(parsed.settings) ? parsed.settings : {}),
    },
    theme: {
      ...initial.theme,
      ...(isPlainRecord(parsed.theme) ? parsed.theme : {}),
    },
    topicProgress: isPlainRecord(parsed.topicProgress)
      ? parsed.topicProgress
      : initial.topicProgress,
    dailyLogs: isPlainRecord(parsed.dailyLogs)
      ? parsed.dailyLogs
      : initial.dailyLogs,
    missLog: Array.isArray(parsed.missLog) ? parsed.missLog : initial.missLog,
    challenges: isPlainRecord(parsed.challenges)
      ? parsed.challenges
      : initial.challenges,
    activeDayOverride:
      typeof parsed.activeDayOverride === 'number' ||
      parsed.activeDayOverride === null
        ? parsed.activeDayOverride
        : initial.activeDayOverride,
    lastUpdated:
      typeof parsed.lastUpdated === 'string'
        ? parsed.lastUpdated
        : initial.lastUpdated,
  };
}

export function loadDashboardState(): DashboardState {
  if (typeof window === 'undefined') {
    return createInitialState();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialState();
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainRecord(parsed)) {
      return createInitialState();
    }
    return mergeWithDefaults(parsed as Partial<DashboardState>);
  } catch {
    return createInitialState();
  }
}

export function saveDashboardState(state: DashboardState): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    const nextState: DashboardState = {
      ...state,
      lastUpdated: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Gracefully ignore storage quota or privacy-mode errors.
  }
}

export function exportStateAsJson(state: DashboardState): string {
  return JSON.stringify(state, null, 2);
}

export function parseImportedState(rawJson: string): DashboardState | null {
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!isPlainRecord(parsed)) {
      return null;
    }

    const hasRequiredShape =
      typeof parsed.version === 'number' &&
      isPlainRecord(parsed.settings) &&
      isPlainRecord(parsed.theme) &&
      isPlainRecord(parsed.topicProgress) &&
      isPlainRecord(parsed.dailyLogs) &&
      Array.isArray(parsed.missLog) &&
      isPlainRecord(parsed.challenges);

    if (!hasRequiredShape) {
      return null;
    }

    return mergeWithDefaults(parsed as Partial<DashboardState>);
  } catch {
    return null;
  }
}

export function downloadStateBackup(state: DashboardState): void {
  if (typeof window === 'undefined') {
    return;
  }

  const json = exportStateAsJson(state);
  const blob = new Blob([json], { type: 'application/json' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `sde-2027-dashboard-backup-${getTodayKey()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}
