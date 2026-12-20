'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { addDays, differenceInCalendarDays, format, parseISO } from 'date-fns';
import { MotionConfig } from 'framer-motion';
import { CHALLENGES_DATA } from '@/data/challengesData';
import { STUDY_PLAN_DAYS } from '@/data/studyPlanData';
import { SYLLABUS_MODULES } from '@/data/syllabusData';
import { BLOCK_TO_SLOT_ID } from '@/data/timetableData';
import {
  ACCENT_SWATCHES,
  DEFAULT_THEME_SETTINGS,
  THEME_PRESETS,
} from '@/data/themesData';
import {
  createEmptyDailyLog,
  downloadStateBackup,
  getTodayKey,
  loadDashboardState,
  parseImportedState,
  saveDashboardState,
} from '@/lib/storage';
import type {
  AuthUser,
  ChallengeProgress,
  DailyLogEntry,
  DashboardState,
  Difficulty,
  HistoryCategory,
  MissLogEntry,
  SessionBlockKey,
  StudyDay,
  SyncStatus,
  ThemePreset,
  ThemeSettings,
  TopicProgress,
  TopicStatus,
  UserSettings,
} from '@/types/dashboard';

export interface DashboardStats {
  totalTopics: number;
  revisedTopics: number;
  inProgressTopics: number;
  overallPct: number;
  p0Total: number;
  p0Done: number;
  p0Pct: number;
  activeChallengesCount: number;
  unresolvedMissCount: number;
  dueMissCount: number;
}

export interface AuthActionResult {
  ok: boolean;
  error?: string;
}

export interface DashboardContextValue {
  state: DashboardState;
  hydrated: boolean;
  activeTheme: ThemePreset;
  todayKey: string;
  activeStudyDay: StudyDay;
  daysUntilStart: number;
  stats: DashboardStats;
  // Auth & Cloud Sync
  user: AuthUser | null;
  authLoading: boolean;
  authConfigured: boolean;
  authDbError: string | null;
  missingEnvKeys: string[];
  signupLocked: boolean;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  refreshAuth: () => Promise<void>;
  login: (email: string, password: string) => Promise<AuthActionResult>;
  signup: (input: {
    displayName: string;
    email: string;
    password: string;
    personalCode: string;
  }) => Promise<AuthActionResult>;
  logout: () => Promise<void>;
  logHistoryEvent: (
    category: HistoryCategory,
    title: string,
    details?: string
  ) => void;
  syncNow: () => Promise<void>;
  // Existing dashboard actions
  setTopicProgress: (topicId: string, patch: Partial<TopicProgress>) => void;
  cycleTopicStatus: (topicId: string) => void;
  adjustStudyHours: (date: string, delta: number) => void;
  setStudyHours: (date: string, hours: number) => void;
  addDsaProblem: (date: string, title: string, difficulty: Difficulty) => void;
  removeLastDsaProblem: (date: string) => void;
  removeDsaProblem: (date: string, problemId: string) => void;
  toggleSessionBlock: (date: string, blockKey: SessionBlockKey) => void;
  toggleTimetableSlot: (
    date: string,
    slotId: string,
    label: string,
    linkedBlockKey?: SessionBlockKey
  ) => void;
  toggleBonusCheck: (date: string) => void;
  toggleHabitDone: (date: string) => void;
  addQuickNote: (date: string, text: string) => void;
  deleteQuickNote: (date: string, noteId: string) => void;
  addMissLogEntry: (
    entry: Omit<
      MissLogEntry,
      'id' | 'dateAdded' | 'revisitDate' | 'resolved' | 'revisitedCount'
    >
  ) => void;
  toggleMissResolved: (id: string) => void;
  markMissRevisited: (id: string) => void;
  deleteMissLogEntry: (id: string) => void;
  toggleChallengeActive: (challengeId: string) => void;
  markChallengeDay: (
    challengeId: string,
    date: string,
    mode: 'done' | 'joker' | 'clear'
  ) => void;
  updateTheme: (patch: Partial<ThemeSettings>) => void;
  selectThemePreset: (themeId: string) => void;
  resetTheme: () => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  setActiveDayOverride: (day: number | null) => void;
  importState: (nextState: DashboardState) => void;
  resetAllData: () => void;
  exportBackup: () => void;
}

const ALL_TOPICS = SYLLABUS_MODULES.flatMap((mod) => mod.topics);
const TOTAL_TOPICS = ALL_TOPICS.length;
const P0_TOPICS = ALL_TOPICS.filter((topic) => topic.priority === 'P0');
const P0_TOTAL = P0_TOPICS.length;
const TOPIC_TITLE_MAP = new Map(ALL_TOPICS.map((t) => [t.id, t.title]));
const CHALLENGE_DEF_MAP = new Map(CHALLENGES_DATA.map((c) => [c.id, c]));

const DEFAULT_TODAY_PLACEHOLDER = '2026-12-21';
const DETERMINISTIC_EPOCH_ISO = '2026-12-21T00:00:00.000Z';
const CLOUD_SYNC_DEBOUNCE_MS = 900;

function createDeterministicInitialState(): DashboardState {
  return {
    version: 1,
    settings: {
      userName: 'Atharv',
      targetStartDate: '2027-01-15',
      targetEndDate: '2027-01-20',
      dailyStudyGoalHours: 8,
      dailyDsaGoal: 5,
      primaryLanguage: 'Java',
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
    lastUpdated: DETERMINISTIC_EPOCH_ISO,
  };
}

function generateId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function hexToRgba(hex: string, alpha: number): string {
  const cleaned = hex.replace('#', '').trim();
  const normalized =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : cleaned;

  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    return `rgba(244, 143, 177, ${alpha})`;
  }

  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function clampHours(value: number): number {
  const rounded = Math.round(value * 2) / 2;
  return Math.max(0, Math.min(16, rounded));
}

function createEmptyTopicProgress(nowIso: string): TopicProgress {
  return {
    status: 'not_started',
    confidence: 0,
    note: '',
    updatedAt: nowIso,
  };
}

function nextTopicStatus(current: TopicStatus): TopicStatus {
  if (current === 'not_started') return 'in_progress';
  if (current === 'in_progress') return 'revised';
  return 'not_started';
}

function formatTopicStatus(status: TopicStatus): string {
  if (status === 'revised') return 'Revised';
  if (status === 'in_progress') return 'In Progress';
  return 'Not Started';
}

function createEmptyChallengeProgress(challengeId: string): ChallengeProgress {
  return {
    challengeId,
    active: false,
    completedDates: [],
    jokerUsedDates: [],
    finished: false,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

export interface DashboardProviderProps {
  children: ReactNode;
}

export function DashboardProvider({ children }: DashboardProviderProps) {
  const [state, setState] = useState<DashboardState>(() =>
    createDeterministicInitialState()
  );
  const [hydrated, setHydrated] = useState(false);
  const [todayKey, setTodayKey] = useState<string>(DEFAULT_TODAY_PLACEHOLDER);

  // Auth & Cloud Sync state
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authConfigured, setAuthConfigured] = useState(true);
  const [authDbError, setAuthDbError] = useState<string | null>(null);
  const [missingEnvKeys, setMissingEnvKeys] = useState<string[]>([]);
  const [signupLocked, setSignupLocked] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const hasHydratedRef = useRef(false);
  const cloudHydratedRef = useRef(false);
  const skipNextCloudSyncRef = useRef(false);
  const syncTimerRef = useRef<number | null>(null);
  const stateRef = useRef<DashboardState>(state);
  const userRef = useRef<AuthUser | null>(user);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const pushStateToCloud = useCallback(
    async (payload: DashboardState): Promise<boolean> => {
      if (typeof window === 'undefined' || !userRef.current) {
        return false;
      }

      if (!navigator.onLine) {
        setSyncStatus('offline');
        return false;
      }

      setSyncStatus('syncing');
      try {
        const res = await fetch('/api/dashboard', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ state: payload }),
        });

        if (!res.ok) {
          setSyncStatus('error');
          return false;
        }

        const data: unknown = await res.json();
        const updatedAt =
          isRecord(data) && typeof data.updatedAt === 'string'
            ? data.updatedAt
            : new Date().toISOString();

        setLastSyncedAt(updatedAt);
        setSyncStatus('synced');
        return true;
      } catch {
        setSyncStatus(navigator.onLine ? 'error' : 'offline');
        return false;
      }
    },
    []
  );

  const hydrateCloudStateForUser = useCallback(
    async (authenticatedUser: AuthUser) => {
      try {
        const res = await fetch('/api/dashboard', { cache: 'no-store' });
        if (!res.ok) {
          const fallbackLocal = loadDashboardState();
          skipNextCloudSyncRef.current = true;
          setState(fallbackLocal);
          setSyncStatus('error');
          hasHydratedRef.current = true;
          cloudHydratedRef.current = true;
          setHydrated(true);
          return;
        }

        const data: unknown = await res.json();
        const cloudRaw = isRecord(data) ? data.state : null;
        const cloudUpdatedAt =
          isRecord(data) && typeof data.updatedAt === 'string'
            ? data.updatedAt
            : null;

        if (cloudRaw !== null && cloudRaw !== undefined) {
          const parsedCloud = parseImportedState(JSON.stringify(cloudRaw));
          if (parsedCloud) {
            skipNextCloudSyncRef.current = true;
            setState(parsedCloud);
            saveDashboardState(parsedCloud);
            setLastSyncedAt(cloudUpdatedAt);
            setSyncStatus('synced');
            hasHydratedRef.current = true;
            cloudHydratedRef.current = true;
            setHydrated(true);
            return;
          }
        }

        // Brand-new account with no cloud row yet: migrate any localStorage data seamlessly.
        const localSeed = loadDashboardState();
        const currentName = localSeed.settings.userName.trim();
        const mergedSeed: DashboardState =
          currentName.length === 0 || currentName === 'Atharv'
            ? {
                ...localSeed,
                settings: {
                  ...localSeed.settings,
                  userName: authenticatedUser.displayName,
                },
                lastUpdated: new Date().toISOString(),
              }
            : localSeed;

        skipNextCloudSyncRef.current = true;
        setState(mergedSeed);
        saveDashboardState(mergedSeed);
        hasHydratedRef.current = true;
        cloudHydratedRef.current = true;
        setHydrated(true);

        // Push initial snapshot to Supabase immediately.
        await pushStateToCloud(mergedSeed);
      } catch {
        const fallbackLocal = loadDashboardState();
        skipNextCloudSyncRef.current = true;
        setState(fallbackLocal);
        setSyncStatus(
          typeof navigator !== 'undefined' && !navigator.onLine
            ? 'offline'
            : 'error'
        );
        hasHydratedRef.current = true;
        cloudHydratedRef.current = true;
        setHydrated(true);
      }
    },
    [pushStateToCloud]
  );

  const refreshAuth = useCallback(async () => {
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      const data: unknown = await res.json();

      if (!isRecord(data)) {
        setAuthConfigured(true);
        setAuthDbError('Unexpected response from server.');
        setUser(null);
        return;
      }

      if (data.code === 'NOT_CONFIGURED' || data.configured === false) {
        const keys = Array.isArray(data.missingKeys)
          ? data.missingKeys.filter(
              (item): item is string => typeof item === 'string'
            )
          : [];
        setAuthConfigured(false);
        setAuthDbError(null);
        setMissingEnvKeys(keys);
        setSignupLocked(false);
        userRef.current = null;
        setUser(null);
        return;
      }

      if (res.status === 503 || data.code === 'DB_ERROR') {
        setAuthConfigured(true);
        setMissingEnvKeys([]);
        setAuthDbError(
          typeof data.error === 'string'
            ? data.error
            : 'Database unreachable. Check MONGODB_URI and Atlas Network Access.'
        );
        userRef.current = null;
        setUser(null);
        return;
      }

      setAuthConfigured(true);
      setAuthDbError(null);
      setMissingEnvKeys([]);
      setSignupLocked(Boolean(data.signupLocked));

      if (data.authenticated === true && isRecord(data.user)) {
        const authedUser: AuthUser = {
          id: String(data.user.id),
          email: String(data.user.email),
          displayName: String(data.user.displayName),
          createdAt: String(data.user.createdAt),
          lastLoginAt:
            typeof data.user.lastLoginAt === 'string'
              ? data.user.lastLoginAt
              : null,
        };
        userRef.current = authedUser;
        setUser(authedUser);
        await hydrateCloudStateForUser(authedUser);
      } else {
        userRef.current = null;
        setUser(null);
      }
    } catch {
      setAuthConfigured(true);
      setAuthDbError(
        'Could not reach the server. Check your connection and retry.'
      );
      setSyncStatus(
        typeof navigator !== 'undefined' && !navigator.onLine
          ? 'offline'
          : 'error'
      );
      userRef.current = null;
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, [hydrateCloudStateForUser]);

  // Initial client mount: check session & hydrate cloud or local look cache.
  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      const localToday = getTodayKey();
      const localCache = loadDashboardState();
      if (cancelled) return;
      setTodayKey(localToday);
      setState(localCache);
      await refreshAuth();
    }

    void bootstrap();

    return () => {
      cancelled = true;
    };
  }, [refreshAuth]);

  // Mirror state to localStorage cache ONLY after initial hydration completes.
  useEffect(() => {
    if (!hydrated || !hasHydratedRef.current) {
      return;
    }
    saveDashboardState(state);
  }, [state, hydrated]);

  // Debounced cloud sync to Supabase after cloud hydration completes.
  useEffect(() => {
    if (!hydrated || !cloudHydratedRef.current || !user) {
      return;
    }

    if (skipNextCloudSyncRef.current) {
      skipNextCloudSyncRef.current = false;
      return;
    }

    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
    }

    const snapshot = state;
    syncTimerRef.current = window.setTimeout(() => {
      void pushStateToCloud(snapshot);
    }, CLOUD_SYNC_DEBOUNCE_MS);

    return () => {
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
      }
    };
  }, [state, hydrated, user, pushStateToCloud]);

  const activeTheme = useMemo<ThemePreset>(() => {
    return (
      THEME_PRESETS.find((preset) => preset.id === state.theme.themeId) ??
      THEME_PRESETS[0]
    );
  }, [state.theme.themeId]);

  // Inject live CSS variables into :root whenever theme or preset changes.
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const matchedSwatch = ACCENT_SWATCHES.find(
      (swatch) =>
        swatch.hex.toLowerCase() === state.theme.accentHex.toLowerCase()
    );
    const accentGlow = matchedSwatch
      ? matchedSwatch.glowHex
      : hexToRgba(state.theme.accentHex, 0.38);

    root.style.setProperty('--bg-canvas', activeTheme.canvasBg);
    root.style.setProperty('--orb-1', activeTheme.ambientOrb1);
    root.style.setProperty('--orb-2', activeTheme.ambientOrb2);
    root.style.setProperty('--orb-3', activeTheme.ambientOrb3);
    root.style.setProperty('--glass-bg-base', activeTheme.cardBgBase);
    root.style.setProperty('--glass-border-base', activeTheme.cardBorder);
    root.style.setProperty('--glass-opacity', String(state.theme.glassOpacity));
    root.style.setProperty('--glass-blur', `${state.theme.backdropBlur}px`);
    root.style.setProperty(
      '--glass-border-alpha',
      String(state.theme.borderBrightness)
    );
    root.style.setProperty(
      '--glow-intensity',
      String(state.theme.glowIntensity)
    );
    root.style.setProperty('--text-primary', activeTheme.textPrimary);
    root.style.setProperty('--text-muted', activeTheme.textMuted);
    root.style.setProperty('--accent-hex', state.theme.accentHex);
    root.style.setProperty('--accent-glow', accentGlow);
    root.dataset.themeMode = activeTheme.isLight ? 'light' : 'dark';
  }, [state.theme, activeTheme]);

  const activeStudyDay = useMemo<StudyDay>(() => {
    if (state.activeDayOverride !== null) {
      const overrideDay = STUDY_PLAN_DAYS.find(
        (d) => d.day === state.activeDayOverride
      );
      if (overrideDay) return overrideDay;
    }

    const matched = STUDY_PLAN_DAYS.find((d) => d.date === todayKey);
    if (matched) return matched;

    const firstDay = STUDY_PLAN_DAYS[0];
    const lastDay = STUDY_PLAN_DAYS[STUDY_PLAN_DAYS.length - 1];
    if (todayKey < firstDay.date) return firstDay;
    if (todayKey > lastDay.date) return lastDay;
    return firstDay;
  }, [state.activeDayOverride, todayKey]);

  const daysUntilStart = useMemo<number>(() => {
    try {
      const target = parseISO(state.settings.targetStartDate);
      const today = parseISO(todayKey);
      const diff = differenceInCalendarDays(target, today);
      return Number.isNaN(diff) ? 0 : Math.max(0, diff);
    } catch {
      return 0;
    }
  }, [state.settings.targetStartDate, todayKey]);

  const stats = useMemo<DashboardStats>(() => {
    let revisedTopics = 0;
    let inProgressTopics = 0;
    let p0Done = 0;

    for (const topic of ALL_TOPICS) {
      const status = state.topicProgress[topic.id]?.status ?? 'not_started';
      if (status === 'revised') {
        revisedTopics += 1;
        if (topic.priority === 'P0') {
          p0Done += 1;
        }
      } else if (status === 'in_progress') {
        inProgressTopics += 1;
      }
    }

    const overallPct =
      TOTAL_TOPICS > 0 ? Math.round((revisedTopics / TOTAL_TOPICS) * 100) : 0;
    const p0Pct = P0_TOTAL > 0 ? Math.round((p0Done / P0_TOTAL) * 100) : 0;

    const activeChallengesCount = Object.values(state.challenges).filter(
      (ch) => ch.active && !ch.finished
    ).length;

    let unresolvedMissCount = 0;
    let dueMissCount = 0;
    for (const item of state.missLog) {
      if (!item.resolved) {
        unresolvedMissCount += 1;
        if (item.revisitDate <= todayKey) {
          dueMissCount += 1;
        }
      }
    }

    return {
      totalTopics: TOTAL_TOPICS,
      revisedTopics,
      inProgressTopics,
      overallPct,
      p0Total: P0_TOTAL,
      p0Done,
      p0Pct,
      activeChallengesCount,
      unresolvedMissCount,
      dueMissCount,
    };
  }, [state.topicProgress, state.challenges, state.missLog, todayKey]);

  const logHistoryEvent = useCallback(
    (category: HistoryCategory, title: string, details?: string) => {
      if (typeof window === 'undefined' || !userRef.current) {
        return;
      }

      const dateKey = getTodayKey();
      void fetch('/api/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dateKey,
          category,
          title,
          details,
        }),
      }).catch(() => {
        // Silently ignore transient network errors to avoid disrupting UX.
      });
    },
    []
  );

  const syncNow = useCallback(async () => {
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    await pushStateToCloud(stateRef.current);
  }, [pushStateToCloud]);

  const login = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });

        const data: unknown = await res.json();
        if (!res.ok) {
          const message =
            isRecord(data) && typeof data.error === 'string'
              ? data.error
              : 'Invalid email or password.';
          return { ok: false, error: message };
        }

        if (!isRecord(data) || !isRecord(data.user)) {
          return { ok: false, error: 'Unexpected response from server.' };
        }

        const authedUser: AuthUser = {
          id: String(data.user.id),
          email: String(data.user.email),
          displayName: String(data.user.displayName),
          createdAt: String(data.user.createdAt),
          lastLoginAt:
            typeof data.user.lastLoginAt === 'string'
              ? data.user.lastLoginAt
              : null,
        };

        userRef.current = authedUser;
        setUser(authedUser);
        setAuthLoading(true);
        await hydrateCloudStateForUser(authedUser);
        setAuthLoading(false);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error. Please try again.' };
      }
    },
    [hydrateCloudStateForUser]
  );

  const signup = useCallback(
    async (input: {
      displayName: string;
      email: string;
      password: string;
      personalCode: string;
    }): Promise<AuthActionResult> => {
      try {
        const res = await fetch('/api/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });

        const data: unknown = await res.json();
        if (!res.ok) {
          const message =
            isRecord(data) && typeof data.error === 'string'
              ? data.error
              : 'Unable to create account.';
          return { ok: false, error: message };
        }

        if (!isRecord(data) || !isRecord(data.user)) {
          return { ok: false, error: 'Unexpected response from server.' };
        }

        const authedUser: AuthUser = {
          id: String(data.user.id),
          email: String(data.user.email),
          displayName: String(data.user.displayName),
          createdAt: String(data.user.createdAt),
          lastLoginAt:
            typeof data.user.lastLoginAt === 'string'
              ? data.user.lastLoginAt
              : null,
        };

        userRef.current = authedUser;
        setUser(authedUser);
        setSignupLocked(true);
        setAuthLoading(true);
        await hydrateCloudStateForUser(authedUser);
        setAuthLoading(false);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error. Please try again.' };
      }
    },
    [hydrateCloudStateForUser]
  );

  const logout = useCallback(async () => {
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }

    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Clear local session state even if network request fails.
    }

    userRef.current = null;
    cloudHydratedRef.current = false;
    setUser(null);
    setSyncStatus('idle');
    setLastSyncedAt(null);
    await refreshAuth();
  }, [refreshAuth]);

  const updateDailyLog = useCallback(
    (date: string, updater: (current: DailyLogEntry) => DailyLogEntry) => {
      setState((prev) => {
        const existing = prev.dailyLogs[date] ?? createEmptyDailyLog(date);
        const updated = updater(existing);
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [date]: updated,
          },
          lastUpdated: new Date().toISOString(),
        };
      });
    },
    []
  );

  const setTopicProgress = useCallback(
    (topicId: string, patch: Partial<TopicProgress>) => {
      const nowIso = new Date().toISOString();
      const prevStatus =
        stateRef.current.topicProgress[topicId]?.status ?? 'not_started';

      setState((prev) => {
        const existing =
          prev.topicProgress[topicId] ?? createEmptyTopicProgress(nowIso);
        return {
          ...prev,
          topicProgress: {
            ...prev.topicProgress,
            [topicId]: {
              ...existing,
              ...patch,
              updatedAt: nowIso,
            },
          },
          lastUpdated: nowIso,
        };
      });

      if (patch.status !== undefined && patch.status !== prevStatus) {
        const topicTitle = TOPIC_TITLE_MAP.get(topicId) ?? topicId;
        logHistoryEvent(
          'topic',
          `${formatTopicStatus(patch.status)}: ${topicTitle}`
        );
      }
    },
    [logHistoryEvent]
  );

  const cycleTopicStatus = useCallback(
    (topicId: string) => {
      const nowIso = new Date().toISOString();
      const currentStatus =
        stateRef.current.topicProgress[topicId]?.status ?? 'not_started';
      const next = nextTopicStatus(currentStatus);

      setState((prev) => {
        const existing =
          prev.topicProgress[topicId] ?? createEmptyTopicProgress(nowIso);
        return {
          ...prev,
          topicProgress: {
            ...prev.topicProgress,
            [topicId]: {
              ...existing,
              status: nextTopicStatus(existing.status),
              updatedAt: nowIso,
            },
          },
          lastUpdated: nowIso,
        };
      });

      const topicTitle = TOPIC_TITLE_MAP.get(topicId) ?? topicId;
      logHistoryEvent('topic', `${formatTopicStatus(next)}: ${topicTitle}`);
    },
    [logHistoryEvent]
  );

  const adjustStudyHours = useCallback(
    (date: string, delta: number) => {
      updateDailyLog(date, (current) => ({
        ...current,
        studyHours: clampHours(current.studyHours + delta),
      }));
    },
    [updateDailyLog]
  );

  const setStudyHours = useCallback(
    (date: string, hours: number) => {
      updateDailyLog(date, (current) => ({
        ...current,
        studyHours: clampHours(hours),
      }));
    },
    [updateDailyLog]
  );

  const addDsaProblem = useCallback(
    (date: string, title: string, difficulty: Difficulty) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      updateDailyLog(date, (current) => ({
        ...current,
        dsaProblems: [
          ...current.dsaProblems,
          {
            id: generateId(),
            title: trimmed,
            difficulty,
            timestamp: new Date().toISOString(),
          },
        ],
      }));
      logHistoryEvent(
        'dsa',
        `Logged DSA (${difficulty}): ${trimmed}`,
        `Date: ${date}`
      );
    },
    [logHistoryEvent, updateDailyLog]
  );

  const removeLastDsaProblem = useCallback(
    (date: string) => {
      updateDailyLog(date, (current) => ({
        ...current,
        dsaProblems: current.dsaProblems.slice(0, -1),
      }));
    },
    [updateDailyLog]
  );

  const removeDsaProblem = useCallback(
    (date: string, problemId: string) => {
      updateDailyLog(date, (current) => ({
        ...current,
        dsaProblems: current.dsaProblems.filter((p) => p.id !== problemId),
      }));
    },
    [updateDailyLog]
  );

  const toggleSessionBlock = useCallback(
    (date: string, blockKey: SessionBlockKey) => {
      const existing = stateRef.current.dailyLogs[date];
      const wasDone = existing?.completedBlocks.includes(blockKey) ?? false;
      const linkedSlotId = BLOCK_TO_SLOT_ID[blockKey];

      updateDailyLog(date, (current) => {
        const exists = current.completedBlocks.includes(blockKey);
        const completedBlocks = exists
          ? current.completedBlocks.filter((k) => k !== blockKey)
          : [...current.completedBlocks, blockKey];

        const existingSlots = current.completedTimetableSlots ?? [];
        const completedTimetableSlots = exists
          ? existingSlots.filter((id) => id !== linkedSlotId)
          : existingSlots.includes(linkedSlotId)
            ? existingSlots
            : [...existingSlots, linkedSlotId];

        return {
          ...current,
          completedBlocks,
          completedTimetableSlots,
        };
      });

      logHistoryEvent(
        'session',
        `${wasDone ? 'Unchecked' : 'Completed'} Block ${blockKey}`,
        `Date: ${date}`
      );
    },
    [logHistoryEvent, updateDailyLog]
  );

  const toggleTimetableSlot = useCallback(
    (
      date: string,
      slotId: string,
      label: string,
      linkedBlockKey?: SessionBlockKey
    ) => {
      const existing = stateRef.current.dailyLogs[date];
      const existingSlotList = existing?.completedTimetableSlots ?? [];
      const wasDone =
        existingSlotList.includes(slotId) ||
        (linkedBlockKey !== undefined &&
          (existing?.completedBlocks.includes(linkedBlockKey) ?? false));

      updateDailyLog(date, (current) => {
        const currentSlots = current.completedTimetableSlots ?? [];
        const currentlyDone =
          currentSlots.includes(slotId) ||
          (linkedBlockKey !== undefined &&
            current.completedBlocks.includes(linkedBlockKey));

        const completedTimetableSlots = currentlyDone
          ? currentSlots.filter((id) => id !== slotId)
          : currentSlots.includes(slotId)
            ? currentSlots
            : [...currentSlots, slotId];

        let completedBlocks = current.completedBlocks;
        if (linkedBlockKey !== undefined) {
          completedBlocks = currentlyDone
            ? current.completedBlocks.filter((k) => k !== linkedBlockKey)
            : current.completedBlocks.includes(linkedBlockKey)
              ? current.completedBlocks
              : [...current.completedBlocks, linkedBlockKey];
        }

        return {
          ...current,
          completedBlocks,
          completedTimetableSlots,
        };
      });

      logHistoryEvent(
        'timetable',
        `${wasDone ? 'Unchecked' : 'Completed'} ${label}`,
        `Date: ${date}`
      );
    },
    [logHistoryEvent, updateDailyLog]
  );

  const toggleBonusCheck = useCallback(
    (date: string) => {
      updateDailyLog(date, (current) => ({
        ...current,
        bonusChecked: !current.bonusChecked,
      }));
    },
    [updateDailyLog]
  );

  const toggleHabitDone = useCallback(
    (date: string) => {
      updateDailyLog(date, (current) => ({
        ...current,
        habitDone: !current.habitDone,
      }));
    },
    [updateDailyLog]
  );

  const addQuickNote = useCallback(
    (date: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      updateDailyLog(date, (current) => ({
        ...current,
        quickNotes: [
          {
            id: generateId(),
            text: trimmed,
            timestamp: new Date().toISOString(),
          },
          ...current.quickNotes,
        ],
      }));
    },
    [updateDailyLog]
  );

  const deleteQuickNote = useCallback(
    (date: string, noteId: string) => {
      updateDailyLog(date, (current) => ({
        ...current,
        quickNotes: current.quickNotes.filter((n) => n.id !== noteId),
      }));
    },
    [updateDailyLog]
  );

  const addMissLogEntry = useCallback(
    (
      entry: Omit<
        MissLogEntry,
        'id' | 'dateAdded' | 'revisitDate' | 'resolved' | 'revisitedCount'
      >
    ) => {
      const addedDate = getTodayKey();
      const revisitDate = format(addDays(parseISO(addedDate), 2), 'yyyy-MM-dd');
      const newEntry: MissLogEntry = {
        ...entry,
        id: generateId(),
        dateAdded: addedDate,
        revisitDate,
        resolved: false,
        revisitedCount: 0,
      };
      setState((prev) => ({
        ...prev,
        missLog: [newEntry, ...prev.missLog],
        lastUpdated: new Date().toISOString(),
      }));
      logHistoryEvent(
        'miss_log',
        `Logged miss: ${entry.problemName}`,
        `${entry.pattern} · Revisit ${revisitDate}`
      );
    },
    [logHistoryEvent]
  );

  const toggleMissResolved = useCallback(
    (id: string) => {
      const target = stateRef.current.missLog.find((item) => item.id === id);
      const nextResolved = target ? !target.resolved : true;

      setState((prev) => ({
        ...prev,
        missLog: prev.missLog.map((item) =>
          item.id === id ? { ...item, resolved: !item.resolved } : item
        ),
        lastUpdated: new Date().toISOString(),
      }));

      if (target) {
        logHistoryEvent(
          'miss_log',
          `${nextResolved ? 'Resolved' : 'Reopened'} miss: ${target.problemName}`
        );
      }
    },
    [logHistoryEvent]
  );

  const markMissRevisited = useCallback(
    (id: string) => {
      const target = stateRef.current.missLog.find((item) => item.id === id);
      const baseKey = getTodayKey();
      const nextRevisit = format(addDays(parseISO(baseKey), 2), 'yyyy-MM-dd');
      setState((prev) => ({
        ...prev,
        missLog: prev.missLog.map((item) =>
          item.id === id
            ? {
                ...item,
                revisitedCount: item.revisitedCount + 1,
                revisitDate: nextRevisit,
              }
            : item
        ),
        lastUpdated: new Date().toISOString(),
      }));
      if (target) {
        logHistoryEvent(
          'miss_log',
          `Revisited miss (+2d): ${target.problemName}`,
          `Next revisit ${nextRevisit}`
        );
      }
    },
    [logHistoryEvent]
  );

  const deleteMissLogEntry = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      missLog: prev.missLog.filter((item) => item.id !== id),
      lastUpdated: new Date().toISOString(),
    }));
  }, []);

  const toggleChallengeActive = useCallback((challengeId: string) => {
    const startKey = getTodayKey();
    setState((prev) => {
      const existing =
        prev.challenges[challengeId] ??
        createEmptyChallengeProgress(challengeId);
      const nextActive = !existing.active;
      return {
        ...prev,
        challenges: {
          ...prev.challenges,
          [challengeId]: {
            ...existing,
            active: nextActive,
            startDate: existing.startDate ?? startKey,
            finished: existing.finished,
          },
        },
        lastUpdated: new Date().toISOString(),
      };
    });
  }, []);

  const markChallengeDay = useCallback(
    (challengeId: string, date: string, mode: 'done' | 'joker' | 'clear') => {
      setState((prev) => {
        const def = CHALLENGE_DEF_MAP.get(challengeId);
        const existing =
          prev.challenges[challengeId] ??
          createEmptyChallengeProgress(challengeId);

        let completedDates = existing.completedDates;
        let jokerUsedDates = existing.jokerUsedDates;

        if (mode === 'done') {
          jokerUsedDates = jokerUsedDates.filter((d) => d !== date);
          if (!completedDates.includes(date)) {
            completedDates = [...completedDates, date].sort();
          }
        } else if (mode === 'joker') {
          completedDates = completedDates.filter((d) => d !== date);
          const maxJokers = def?.maxJokers ?? 3;
          if (
            !jokerUsedDates.includes(date) &&
            jokerUsedDates.length < maxJokers
          ) {
            jokerUsedDates = [...jokerUsedDates, date].sort();
          }
        } else {
          completedDates = completedDates.filter((d) => d !== date);
          jokerUsedDates = jokerUsedDates.filter((d) => d !== date);
        }

        const durationDays = def?.durationDays ?? Number.POSITIVE_INFINITY;
        const finished = completedDates.length >= durationDays;

        return {
          ...prev,
          challenges: {
            ...prev.challenges,
            [challengeId]: {
              ...existing,
              completedDates,
              jokerUsedDates,
              finished,
            },
          },
          lastUpdated: new Date().toISOString(),
        };
      });

      if (mode === 'done' || mode === 'joker') {
        const def = CHALLENGE_DEF_MAP.get(challengeId);
        logHistoryEvent(
          'challenge',
          `${mode === 'done' ? 'Checked in' : 'Used joker'}: ${def?.title ?? challengeId}`,
          `Date: ${date}`
        );
      }
    },
    [logHistoryEvent]
  );

  const updateTheme = useCallback((patch: Partial<ThemeSettings>) => {
    setState((prev) => ({
      ...prev,
      theme: {
        ...prev.theme,
        ...patch,
      },
      lastUpdated: new Date().toISOString(),
    }));
  }, []);

  const selectThemePreset = useCallback((themeId: string) => {
    const preset = THEME_PRESETS.find((p) => p.id === themeId);
    if (!preset) return;
    setState((prev) => ({
      ...prev,
      theme: {
        ...prev.theme,
        themeId: preset.id,
        accentHex: preset.defaultAccent,
      },
      lastUpdated: new Date().toISOString(),
    }));
  }, []);

  const resetTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: { ...DEFAULT_THEME_SETTINGS },
      lastUpdated: new Date().toISOString(),
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
      lastUpdated: new Date().toISOString(),
    }));
  }, []);

  const setActiveDayOverride = useCallback((day: number | null) => {
    const valid =
      day !== null && day >= 1 && day <= STUDY_PLAN_DAYS.length ? day : null;
    setState((prev) => ({
      ...prev,
      activeDayOverride: valid,
      lastUpdated: new Date().toISOString(),
    }));
  }, []);

  const importState = useCallback(
    (nextState: DashboardState) => {
      setState({
        ...nextState,
        lastUpdated: new Date().toISOString(),
      });
      logHistoryEvent('backup', 'Restored dashboard from JSON backup');
    },
    [logHistoryEvent]
  );

  const resetAllData = useCallback(() => {
    setState({
      ...createDeterministicInitialState(),
      lastUpdated: new Date().toISOString(),
    });
    logHistoryEvent('settings', 'Reset all dashboard progress');
  }, [logHistoryEvent]);

  const exportBackup = useCallback(() => {
    downloadStateBackup(state);
  }, [state]);

  const value = useMemo<DashboardContextValue>(
    () => ({
      state,
      hydrated,
      activeTheme,
      todayKey,
      activeStudyDay,
      daysUntilStart,
      stats,
      user,
      authLoading,
      authConfigured,
      authDbError,
      missingEnvKeys,
      signupLocked,
      syncStatus,
      lastSyncedAt,
      refreshAuth,
      login,
      signup,
      logout,
      logHistoryEvent,
      syncNow,
      setTopicProgress,
      cycleTopicStatus,
      adjustStudyHours,
      setStudyHours,
      addDsaProblem,
      removeLastDsaProblem,
      removeDsaProblem,
      toggleSessionBlock,
      toggleTimetableSlot,
      toggleBonusCheck,
      toggleHabitDone,
      addQuickNote,
      deleteQuickNote,
      addMissLogEntry,
      toggleMissResolved,
      markMissRevisited,
      deleteMissLogEntry,
      toggleChallengeActive,
      markChallengeDay,
      updateTheme,
      selectThemePreset,
      resetTheme,
      updateSettings,
      setActiveDayOverride,
      importState,
      resetAllData,
      exportBackup,
    }),
    [
      state,
      hydrated,
      activeTheme,
      todayKey,
      activeStudyDay,
      daysUntilStart,
      stats,
      user,
      authLoading,
      authConfigured,
      authDbError,
      missingEnvKeys,
      signupLocked,
      syncStatus,
      lastSyncedAt,
      refreshAuth,
      login,
      signup,
      logout,
      logHistoryEvent,
      syncNow,
      setTopicProgress,
      cycleTopicStatus,
      adjustStudyHours,
      setStudyHours,
      addDsaProblem,
      removeLastDsaProblem,
      removeDsaProblem,
      toggleSessionBlock,
      toggleTimetableSlot,
      toggleBonusCheck,
      toggleHabitDone,
      addQuickNote,
      deleteQuickNote,
      addMissLogEntry,
      toggleMissResolved,
      markMissRevisited,
      deleteMissLogEntry,
      toggleChallengeActive,
      markChallengeDay,
      updateTheme,
      selectThemePreset,
      resetTheme,
      updateSettings,
      setActiveDayOverride,
      importState,
      resetAllData,
      exportBackup,
    ]
  );

  return (
    <DashboardContext.Provider value={value}>
      <MotionConfig reducedMotion={state.theme.reducedMotion ? 'always' : 'user'}>
        {children}
      </MotionConfig>
    </DashboardContext.Provider>
  );
}

export function useDashboard(): DashboardContextValue {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return ctx;
}
