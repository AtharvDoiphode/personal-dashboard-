export type Priority = 'P0' | 'P1' | 'P2';

export type TopicStatus = 'not_started' | 'in_progress' | 'revised';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type ChallengeDifficulty = 'Easy' | 'Steady' | 'Bold';

export type DsaLanguage = 'Python' | 'Java' | 'C++';

export type SessionBlockKey = 'A' | 'B' | 'C' | 'D';

export type NavRoute =
  | '/'
  | '/timetable'
  | '/syllabus'
  | '/plan'
  | '/miss-log'
  | '/challenges'
  | '/look';

export type LevelNumber = 1 | 2 | 3 | 4 | 5 | 6;

export interface SyllabusTopic {
  id: string;
  moduleId: string;
  title: string;
  subtext?: string;
  priority: Priority;
  group: string;
}

export interface SyllabusModule {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  description: string;
  defaultPriority: Priority;
  accentHint: string;
  topics: SyllabusTopic[];
}

export interface TopicProgress {
  status: TopicStatus;
  confidence: 0 | 1 | 2 | 3 | 4 | 5;
  note: string;
  updatedAt: string;
}

export interface StudyBlock {
  key: SessionBlockKey;
  label: string;
  category: string;
  task: string;
  durationLabel: string;
}

export interface StudyDay {
  day: number;
  date: string;
  displayDate: string;
  weekday: string;
  level: LevelNumber;
  levelTitle: string;
  phase: 'Core Prep' | 'Revision Blitz' | 'Mock & Launch' | 'Warm-Up Rounds';
  milestone?: string;
  blocks: StudyBlock[];
}

export interface DsaProblemEntry {
  id: string;
  title: string;
  difficulty: Difficulty;
  timestamp: string;
}

export interface DailyLogEntry {
  date: string;
  studyHours: number;
  dsaProblems: DsaProblemEntry[];
  completedBlocks: SessionBlockKey[];
  completedTimetableSlots?: string[];
  bonusChecked: boolean;
  habitDone: boolean;
  quickNotes: { id: string; text: string; timestamp: string }[];
}

export type TimetableSlotKind =
  | 'plan'
  | 'study'
  | 'break'
  | 'revision'
  | 'shutdown';

export interface TimetableSlot {
  id: string;
  startTime: string;
  endTime: string;
  startMinutes: number;
  endMinutes: number;
  title: string;
  durationLabel: string;
  kind: TimetableSlotKind;
  defaultTask: string;
  linkedBlockKey?: SessionBlockKey;
}

export interface MissLogEntry {
  id: string;
  problemName: string;
  url?: string;
  pattern: string;
  difficulty: Difficulty;
  reasonMissed: string;
  dateAdded: string;
  revisitDate: string;
  resolved: boolean;
  revisitedCount: number;
}

export interface ChallengeDefinition {
  id: string;
  category:
    | 'DSA Coach'
    | 'CS & SQL Coach'
    | 'LLD & System Coach'
    | 'Consistency Coach';
  title: string;
  description: string;
  durationDays: number;
  difficulty: ChallengeDifficulty;
  iconName: string;
  maxJokers: number;
}

export interface ChallengeProgress {
  challengeId: string;
  active: boolean;
  startDate?: string;
  completedDates: string[];
  jokerUsedDates: string[];
  finished: boolean;
}

export interface ThemePreset {
  id: string;
  name: string;
  subtitle: string;
  isLight?: boolean;
  canvasBg: string;
  ambientOrb1: string;
  ambientOrb2: string;
  ambientOrb3: string;
  cardBgBase: string;
  cardBorder: string;
  textPrimary: string;
  textMuted: string;
  defaultAccent: string;
}

export interface AccentSwatch {
  id: string;
  name: string;
  hex: string;
  glowHex: string;
}

export interface ThemeSettings {
  themeId: string;
  accentHex: string;
  glassOpacity: number;
  backdropBlur: number;
  borderBrightness: number;
  glowIntensity: number;
  reducedMotion: boolean;
}

export interface UserSettings {
  userName: string;
  targetStartDate: string;
  targetEndDate: string;
  dailyStudyGoalHours: number;
  dailyDsaGoal: number;
  primaryLanguage: DsaLanguage;
  weeklyHabitLabel: string;
  weeklyHabitTargetDays: number;
}

export interface DashboardState {
  version: number;
  settings: UserSettings;
  theme: ThemeSettings;
  topicProgress: Record<string, TopicProgress>;
  dailyLogs: Record<string, DailyLogEntry>;
  missLog: MissLogEntry[];
  challenges: Record<string, ChallengeProgress>;
  activeDayOverride: number | null;
  lastUpdated: string;
}

export type HistoryCategory =
  | 'auth'
  | 'topic'
  | 'dsa'
  | 'session'
  | 'hours'
  | 'miss_log'
  | 'challenge'
  | 'timetable'
  | 'settings'
  | 'backup';

export interface HistoryEvent {
  id: string;
  dateKey: string;
  category: HistoryCategory;
  title: string;
  details?: string;
  createdAt: string;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  createdAt: string;
  lastLoginAt?: string | null;
}

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'offline' | 'error';
