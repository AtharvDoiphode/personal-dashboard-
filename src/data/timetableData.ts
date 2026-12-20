import type {
  LevelNumber,
  SessionBlockKey,
  TimetableSlot,
} from '@/types/dashboard';

export const DAY_START_MINUTES = 600; // 10:00 AM
export const HARD_STOP_MINUTES = 1140; // 7:00 PM

export const BLOCK_TO_SLOT_ID: Record<SessionBlockKey, string> = {
  A: 'block-a',
  B: 'block-b',
  C: 'block-c',
  D: 'block-d',
};

export const DAILY_TIMETABLE: ReadonlyArray<TimetableSlot> = [
  {
    id: 'kickoff',
    startTime: '10:00 AM',
    endTime: '10:15 AM',
    startMinutes: 600,
    endMinutes: 615,
    title: 'Kickoff',
    durationLabel: '15m',
    kind: 'plan',
    defaultTask: "Check today's Level goal & queue 1–2 due Miss Log items",
  },
  {
    id: 'block-a',
    startTime: '10:15 AM',
    endTime: '12:30 PM',
    startMinutes: 615,
    endMinutes: 750,
    title: 'Block A · Daily Coding',
    durationLabel: '2h 15m',
    kind: 'study',
    defaultTask: 'Java / OOPs / DSA coding (phone away)',
    linkedBlockKey: 'A',
  },
  {
    id: 'break-morning',
    startTime: '12:30 PM',
    endTime: '12:45 PM',
    startMinutes: 750,
    endMinutes: 765,
    title: 'Break',
    durationLabel: '15m',
    kind: 'break',
    defaultTask: 'Walk, water, eyes off screen',
  },
  {
    id: 'block-b',
    startTime: '12:45 PM',
    endTime: '02:00 PM',
    startMinutes: 765,
    endMinutes: 840,
    title: 'Block B · Core Concepts',
    durationLabel: '1h 15m',
    kind: 'study',
    defaultTask: 'Java internals, SQL, OS, CN, or System Design',
    linkedBlockKey: 'B',
  },
  {
    id: 'break-lunch',
    startTime: '02:00 PM',
    endTime: '02:45 PM',
    startMinutes: 840,
    endMinutes: 885,
    title: 'Lunch Break',
    durationLabel: '45m',
    kind: 'break',
    defaultTask: 'Meal & off-screen recharge',
  },
  {
    id: 'block-c',
    startTime: '02:45 PM',
    endTime: '04:30 PM',
    startMinutes: 885,
    endMinutes: 990,
    title: 'Block C · Coding Lab / LLD',
    durationLabel: '1h 45m',
    kind: 'study',
    defaultTask: 'Java labs, OOPs/LLD builds, APIs, AWS, projects',
    linkedBlockKey: 'C',
  },
  {
    id: 'break-evening',
    startTime: '04:30 PM',
    endTime: '04:45 PM',
    startMinutes: 990,
    endMinutes: 1005,
    title: 'Break',
    durationLabel: '15m',
    kind: 'break',
    defaultTask: 'Stretch, tea, or snack',
  },
  {
    id: 'block-d',
    startTime: '04:45 PM',
    endTime: '06:00 PM',
    startMinutes: 1005,
    endMinutes: 1080,
    title: 'Block D · Drill & Prep',
    durationLabel: '1h 15m',
    kind: 'study',
    defaultTask: 'Mini-OAs, SQL drills, HLD notes, resume, mocks',
    linkedBlockKey: 'D',
  },
  {
    id: 'revision',
    startTime: '06:00 PM',
    endTime: '06:45 PM',
    startMinutes: 1080,
    endMinutes: 1125,
    title: 'Revision & Miss Log',
    durationLabel: '45m',
    kind: 'revision',
    defaultTask: 'Re-solve 2-day-old stuck code from scratch & recall aloud',
  },
  {
    id: 'shutdown',
    startTime: '06:45 PM',
    endTime: '07:00 PM',
    startMinutes: 1125,
    endMinutes: 1140,
    title: 'Shutdown & Log',
    durationLabel: '15m',
    kind: 'shutdown',
    defaultTask: 'Tick finished slots, drop 1-line note, close laptop',
  },
];

export const WORK_TIMETABLE_SLOTS: ReadonlyArray<TimetableSlot> =
  DAILY_TIMETABLE.filter((slot) => slot.kind !== 'break');

export interface SdeLevelMeta {
  level: LevelNumber;
  shortLabel: string;
  title: string;
  dayRange: string;
  startDay: number;
  endDay: number;
  description: string;
}

export const SDE_LEVELS: ReadonlyArray<SdeLevelMeta> = [
  {
    level: 1,
    shortLabel: 'L1 Core Java',
    title: 'Core Java Full',
    dayRange: 'D1–5',
    startDay: 1,
    endDay: 5,
    description:
      'Syntax, Strings, Memory/GC, Collections, Streams, Exceptions & Sorting',
  },
  {
    level: 2,
    shortLabel: 'L2 OOPs',
    title: 'Java OOPs Full',
    dayRange: 'D6–9',
    startDay: 6,
    endDay: 9,
    description:
      '4 Pillars, Keywords, Interfaces, equals/hashCode, SOLID & Design Patterns',
  },
  {
    level: 3,
    shortLabel: 'L3 DSA Core',
    title: 'DSA Core',
    dayRange: 'D10–15',
    startDay: 10,
    endDay: 15,
    description:
      'Arrays, Hashing, Sliding Window, Binary Search, Linked Lists, Stacks & Backtracking',
  },
  {
    level: 4,
    shortLabel: 'L4 DSA Adv',
    title: 'DSA Advanced',
    dayRange: 'D16–21',
    startDay: 16,
    endDay: 21,
    description:
      'Heaps, Greedy, Trees, BSTs, Tries, Graphs, DSU + Backend/SD/AWS',
  },
  {
    level: 5,
    shortLabel: 'L5 DP & Mocks',
    title: 'DP & Full Mocks',
    dayRange: 'D22–26',
    startDay: 22,
    endDay: 26,
    description:
      'Dynamic Programming, Revision Blitz, Resume, STAR & Timed Mocks',
  },
  {
    level: 6,
    shortLabel: 'L6 Warm-Up',
    title: 'Warm-Up Rounds',
    dayRange: 'D27–31',
    startDay: 27,
    endDay: 31,
    description: 'Miss Log warm-ups, company prep, live OAs & interviews',
  },
];
