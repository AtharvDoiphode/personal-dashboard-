import type { StudyBlock, StudyDay } from '@/types/dashboard';

function makeBlocks(a: string, b: string, c: string, d: string): StudyBlock[] {
  return [
    {
      key: 'A',
      label: 'Block A',
      category: 'Daily Coding',
      task: a,
      durationLabel: '2h 15m',
    },
    {
      key: 'B',
      label: 'Block B',
      category: 'Core Concepts',
      task: b,
      durationLabel: '1h 15m',
    },
    {
      key: 'C',
      label: 'Block C',
      category: 'Coding Lab / LLD',
      task: c,
      durationLabel: '1h 45m',
    },
    {
      key: 'D',
      label: 'Block D',
      category: 'Drill & Prep',
      task: d,
      durationLabel: '1h 15m',
    },
  ];
}

export const STUDY_PLAN_DAYS: StudyDay[] = [
  // LEVEL 1 — Core Java Full (Days 1–5)
  {
    day: 1,
    date: '2026-12-21',
    displayDate: 'Dec 21',
    weekday: 'Mon',
    level: 1,
    levelTitle: 'Core Java Full',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'JDK/JVM/JRE, primitives, casting, operators, control flow, switch, loops',
      'Complexity (Big-O), Stack vs. Heap, basic maths (GCD, primes, palindrome)',
      'Solve 10 core Java coding drills (loops, patterns, digits, primes, recursion basics)',
      'Fast I/O (BufferedReader), Git prep repo & deploy check'
    ),
  },
  {
    day: 2,
    date: '2026-12-22',
    displayDate: 'Dec 22',
    weekday: 'Tue',
    level: 1,
    levelTitle: 'Core Java Full',
    phase: 'Core Prep',
    blocks: makeBlocks(
      '1D/2D Arrays, Strings, String Pool, StringBuilder / StringBuffer',
      'SQL Commands Part 1 (SELECT, WHERE, GROUP BY, HAVING, aggregates)',
      'Solve 10 Java String/Array drills (reverse, anagram, frequency, rotate, matrix)',
      'Sorting impl in Java (Merge Sort & Quick Sort from scratch)'
    ),
  },
  {
    day: 3,
    date: '2026-12-23',
    displayDate: 'Dec 23',
    weekday: 'Wed',
    level: 1,
    levelTitle: 'Core Java Full',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Wrapper classes, autoboxing, packages, access modifiers, Exception Handling',
      'SQL Commands Part 2 (JOINs, CASE, CTE, Window Functions, DDL/DML)',
      'Build a robust CLI utility in Java using custom exceptions & clean methods',
      'Solve 5 SQL interview queries (Nth salary, duplicates, manager compare)'
    ),
  },
  {
    day: 4,
    date: '2026-12-24',
    displayDate: 'Dec 24',
    weekday: 'Thu',
    level: 1,
    levelTitle: 'Core Java Full',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Collections Framework Deep Dive (ArrayList, LinkedList, HashSet, TreeSet, HashMap internals)',
      'DB Theory: ER modeling, keys, Normalization 1NF–BCNF, ACID',
      'Practice PriorityQueue, ArrayDeque, Comparable/Comparator custom sorting (8 drills)',
      'Write HashMap collision & load-factor explanation notes'
    ),
  },
  {
    day: 5,
    date: '2026-12-25',
    displayDate: 'Dec 25',
    weekday: 'Fri',
    level: 1,
    levelTitle: 'Core Java Full',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Generics, Lambdas, Functional Interfaces, Streams API (map/filter/collect) + Multithreading basics',
      'DB Theory: B/B+ Tree Indexing, isolation/locking, EXPLAIN, SQL vs. NoSQL/Mongo',
      'Java Level 1 Check: 15 mixed Java coding & Collections drills without AI',
      'Review Week 1 Java Miss Log & lock Java cheat sheet'
    ),
  },

  // LEVEL 2 — Java OOPs Full (Days 6–9)
  {
    day: 6,
    date: '2026-12-26',
    displayDate: 'Dec 26',
    weekday: 'Sat',
    level: 2,
    levelTitle: 'Java OOPs Full',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Classes, objects, constructors, chaining (this()/super()), static, final, Encapsulation',
      'OOPs memory view: object references, shallow vs. deep copy, String immutability recipe',
      'Code 4 encapsulated Java models (BankAccount, LibraryItem, Order, Immutable User)',
      'Timed 45m Java OOPs output-prediction & MCQs quiz'
    ),
  },
  {
    day: 7,
    date: '2026-12-27',
    displayDate: 'Dec 27',
    weekday: 'Sun',
    level: 2,
    levelTitle: 'Java OOPs Full',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Inheritance, Abstraction, Abstract Class vs. Interface, Java 8 default/static, Diamond problem',
      'Polymorphism (overloading vs. overriding), covariant returns, method hiding',
      'Refactor rigid inheritance examples into Composition (HAS-A) + clean interfaces',
      'Write 10 tough OOPs interview Q&As aloud (with code examples)'
    ),
  },
  {
    day: 8,
    date: '2026-12-28',
    displayDate: 'Dec 28',
    weekday: 'Mon',
    level: 2,
    levelTitle: 'Java OOPs Full',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Object contract (equals/hashCode/toString), enums, records, sealed classes overview',
      'Clean Code (DRY/KISS/YAGNI) & SOLID principles (all 5 with Java before/after)',
      'Design Patterns in Java: Strategy, Factory, Observer, State, Singleton, Decorator',
      'Sketch class diagram for Parking Lot & Splitwise'
    ),
  },
  {
    day: 9,
    date: '2026-12-29',
    displayDate: 'Dec 29',
    weekday: 'Tue',
    level: 2,
    levelTitle: 'Java OOPs Full',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'OOPs Capstone Build in Java: Parking Lot (entities, services, Strategy pricing, CLI driver)',
      'REST APIs & HTTP basics (methods, status codes, headers, pagination, idempotency)',
      'Complete & test Parking Lot edge cases (full lot, invalid ticket, multi-floor)',
      'Review OOPs Level 2 mastery — ready to launch DSA tomorrow!'
    ),
  },

  // LEVEL 3 — DSA Core (Days 10–15)
  {
    day: 10,
    date: '2026-12-30',
    displayDate: 'Dec 30',
    weekday: 'Wed',
    level: 3,
    levelTitle: 'DSA Core',
    phase: 'Core Prep',
    blocks: makeBlocks(
      "DSA Starts! Arrays Easy–Medium (Kadane's, DNF, Prefix Sum, 2-Sum, subarrays)",
      'OS: Processes vs. threads, PCB, context switch, CPU scheduling (FCFS/SJF/RR)',
      'Arrays Hard (3/4-Sum, Merge Intervals, Count Inversions, Matrix Spiral/Rotate)',
      'Log every missed pattern into Miss Log (2-day revisit queue)'
    ),
  },
  {
    day: 11,
    date: '2026-12-31',
    displayDate: 'Dec 31',
    weekday: 'Thu',
    level: 3,
    levelTitle: 'DSA Core',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Strings (anagrams, palindromes, Roman, substrings) + Hashing (Longest Consecutive)',
      'OS: Synchronization (mutex, semaphores, Producer-Consumer) & Deadlocks (4 conditions)',
      'Two Pointers + Sliding Window (fixed/variable, Longest Unique, Min Window Substring)',
      'Re-solve Day 10 misses + quick 2026 wrap-up'
    ),
  },
  {
    day: 12,
    date: '2027-01-01',
    displayDate: 'Jan 1',
    weekday: 'Fri',
    level: 3,
    levelTitle: 'DSA Core',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Binary Search 1D, Bounds, Rotated Sorted Arrays',
      'OS: Paging, segmentation, virtual memory, thrashing, LRU replacement',
      'Binary Search on Answers (Koko, Aggressive Cows, Book Allocation) + 2D Matrix BS',
      'Timed mini-OA: 2 Easy/Med Arrays/BS (45m)'
    ),
  },
  {
    day: 13,
    date: '2027-01-02',
    displayDate: 'Jan 2',
    weekday: 'Sat',
    level: 3,
    levelTitle: 'DSA Core',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Linked Lists (1D/DLL, reversal, Floyd cycle, merge sorted, reverse in K-groups)',
      'CN: OSI/TCP-IP, DNS, ports/sockets, TCP vs. UDP, 3-way handshake, flow/congestion',
      'LLD Build #2 (Java): Splitwise (equal/exact/percent + debt simplification)',
      'Explain "What happens when you type google.com?" end-to-end'
    ),
  },
  {
    day: 14,
    date: '2027-01-03',
    displayDate: 'Jan 3',
    weekday: 'Sun',
    level: 3,
    levelTitle: 'DSA Core',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Stacks & Queues + Monotonic Stack/Queue (NGE, Histogram, Sliding Window Max)',
      'CN: HTTP/HTTPS, TLS overview, latency vs. throughput, Load Balancers & Reverse Proxy',
      'Mock OA #1 (75m: 2 Med DSA + OS/CN/SQL MCQs) + review',
      'Re-solve top 4 Miss Log problems'
    ),
  },
  {
    day: 15,
    date: '2027-01-04',
    displayDate: 'Jan 4',
    weekday: 'Mon',
    level: 3,
    levelTitle: 'DSA Core',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Recursion & Backtracking (subsequences, combos, permutations, N-Queens, Word Search)',
      'Web Security (Auth/Authz, Session vs. JWT, OAuth2, bcrypt, SQLi, XSS, CSRF, OWASP Top 10)',
      'LLD Build #3 (Java): LRU Cache + Token Bucket Rate Limiter',
      'Review Week 2 errors & check DSA Tank trend'
    ),
  },

  // LEVEL 4 — DSA Advanced (Days 16–21)
  {
    day: 16,
    date: '2027-01-05',
    displayDate: 'Jan 5',
    weekday: 'Tue',
    level: 4,
    levelTitle: 'DSA Advanced',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Heaps / PriorityQueue (Top-K, Merge K Lists, Median Stream, Task Scheduler)',
      'System Design 1 (Scaling, L4/L7 LB, Redis caching, CDN, Replication, Sharding)',
      'LLD Build #4 (Java): BookMyShow (seat locking) OR Elevator System',
      'Timed Heap/Stack drill (2 Med, 50m)'
    ),
  },
  {
    day: 17,
    date: '2027-01-06',
    displayDate: 'Jan 6',
    weekday: 'Wed',
    level: 4,
    levelTitle: 'DSA Advanced',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Greedy Algorithms (intervals, N meetings, Jump Game, Candy) + Bit Manipulation',
      'System Design 2 (CAP, consistency, Kafka/queues, API Gateway, monolith vs. micro, retries)',
      'Project #1 Hardening (PeerLearn / CollabMatch): schema README, API validation, tests',
      'Rehearse 1-min explanations of CAP, Redis & Kafka'
    ),
  },
  {
    day: 18,
    date: '2027-01-07',
    displayDate: 'Jan 7',
    weekday: 'Thu',
    level: 4,
    levelTitle: 'DSA Advanced',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Binary Trees Part 1 (DFS/BFS traversals, views, height, diameter, boundary)',
      'HLD Case Study #1: URL Shortener + Rate Limiter (1-page diagram + math)',
      'Git workflows + Docker Basics (Dockerfile, docker-compose) + GitHub Actions CI',
      'Verify tests & CI pass green on Project #1'
    ),
  },
  {
    day: 19,
    date: '2027-01-08',
    displayDate: 'Jan 8',
    weekday: 'Fri',
    level: 4,
    levelTitle: 'DSA Advanced',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Binary Trees Part 2 (LCA, max path sum, serialize/deserialize, burn tree)',
      'HLD Case Study #2: Real-Time Chat & Notification Service (map to Socket.IO/WebRTC)',
      'AWS Core Day 1: IAM, EC2, S3 (+ pre-signed URLs), VPC basics',
      'Explain Project #1 architecture in 3 min aloud'
    ),
  },
  {
    day: 20,
    date: '2027-01-09',
    displayDate: 'Jan 9',
    weekday: 'Sat',
    level: 4,
    levelTitle: 'DSA Advanced',
    phase: 'Revision Blitz',
    blocks: makeBlocks(
      'BSTs (validate, CRUD, Kth smallest, LCA, Iterator, recover) + Tries basics',
      'AWS Core Day 2: Lambda, RDS vs. DynamoDB, ElastiCache, SQS/SNS, CloudWatch',
      'AI Engineering Day: LLM API structured JSON, RAG overview, 20-case eval table on 1 demo',
      'Practice reviewing a buggy AI-generated Java function'
    ),
  },
  {
    day: 21,
    date: '2027-01-10',
    displayDate: 'Jan 10',
    weekday: 'Sun',
    level: 4,
    levelTitle: 'DSA Advanced',
    phase: 'Revision Blitz',
    blocks: makeBlocks(
      "Graphs: BFS/DFS (components, flood fill, cycle, bipartite) + Topo Sort (Kahn's)",
      "Dijkstra's Shortest Path + Union-Find / DSU (Kruskal's MST) + Mock OA #2",
      'Project Stack Recap (Node/Express event loop, React/Next.js/TS for resume defense)',
      'Start Miss Log weekend sweep'
    ),
  },

  // LEVEL 5 — DP & Full Mocks (Days 22–26)
  {
    day: 22,
    date: '2027-01-11',
    displayDate: 'Jan 11',
    weekday: 'Mon',
    level: 5,
    levelTitle: 'DP & Full Mocks',
    phase: 'Mock & Launch',
    blocks: makeBlocks(
      'DP Part 1: 1D DP (climbing stairs, rob, frog jump) + 2D Grid DP',
      'Revision Blitz: Core Java + Collections + OOPs + SOLID',
      'Full Mock #1: 45m live DSA (out loud) + 15m debrief',
      '1-Page ATS Resume draft with quantified impact bullets'
    ),
  },
  {
    day: 23,
    date: '2027-01-12',
    displayDate: 'Jan 12',
    weekday: 'Tue',
    level: 5,
    levelTitle: 'DP & Full Mocks',
    phase: 'Mock & Launch',
    blocks: makeBlocks(
      'DP Part 2: Subsequences / Knapsack / Coin Change / Target Sum',
      'Revision Blitz: SQL joins/CTEs/windows + ACID + Indexing + Mongo basics',
      'Full Mock #2: 60–90m Java Machine Coding (from blank folder) + critique',
      'Start Tier 1 referral DMs & first applications batch'
    ),
  },
  {
    day: 24,
    date: '2027-01-13',
    displayDate: 'Jan 13',
    weekday: 'Wed',
    level: 5,
    levelTitle: 'DP & Full Mocks',
    phase: 'Mock & Launch',
    blocks: makeBlocks(
      'DP Part 3: Strings (LCS, Edit Distance, Palindromes) + Stocks',
      'Revision Blitz: OS (deadlocks, paging, threads) + CN (TCP, TLS, DNS, HTTP)',
      'Full Mock #3: Core CS + Project Deep Dive + Behavioral STAR (record yourself)',
      'Prepare 8–10 STAR stories & trim vague phrasing'
    ),
  },
  {
    day: 25,
    date: '2027-01-14',
    displayDate: 'Jan 14',
    weekday: 'Thu',
    level: 5,
    levelTitle: 'DP & Full Mocks',
    phase: 'Mock & Launch',
    blocks: makeBlocks(
      'DP Part 4: LIS + Partition/MCM overview + Weakest Pattern Catch-up',
      'Revision Blitz: APIs, Auth/JWT/OAuth2, OWASP Top 10, SD & AWS cheat sheet',
      'Full Mock #4: Mixed DSA (1 Med + 1 Med-Hard) + HLD mini-question (20m)',
      'Freeze new topics; keep only Miss Log + 1-page cheat sheets'
    ),
  },
  {
    day: 26,
    date: '2027-01-15',
    displayDate: 'Jan 15',
    weekday: 'Fri',
    level: 5,
    levelTitle: 'DP & Full Mocks',
    phase: 'Mock & Launch',
    milestone: 'Target Readiness Day',
    blocks: makeBlocks(
      '2 light revision Meds (confidence set) + calm review',
      'Skim 1-page cheat sheets (Java, OOPs, SQL, OS, CN, SOLID, SD, AWS)',
      'Launch Window Opens: Tier 1/2 apps, follow up referrals, warm-up OAs',
      'Early sleep, desk/mic check, calm confidence'
    ),
  },

  // LEVEL 6 — Warm-Up Rounds (Days 27–31)
  {
    day: 27,
    date: '2027-01-16',
    displayDate: 'Jan 16',
    weekday: 'Sat',
    level: 6,
    levelTitle: 'Warm-Up Rounds',
    phase: 'Warm-Up Rounds',
    blocks: makeBlocks(
      '1–2 warm-up Java Meds (Miss Log queue only)',
      'Company-tagged Java/OOPs/SQL rapid cards',
      'Warm-up OA / recruiter screen prep',
      'Log every question asked → ideal answer'
    ),
  },
  {
    day: 28,
    date: '2027-01-17',
    displayDate: 'Jan 17',
    weekday: 'Sun',
    level: 6,
    levelTitle: 'Warm-Up Rounds',
    phase: 'Warm-Up Rounds',
    blocks: makeBlocks(
      '1–2 warm-up Meds (weakest topic only)',
      'Review STAR stories + project metrics',
      'Tier 1 interview / OA execution & debrief',
      'Patch gaps exposed in rounds'
    ),
  },
  {
    day: 29,
    date: '2027-01-18',
    displayDate: 'Jan 18',
    weekday: 'Mon',
    level: 6,
    levelTitle: 'Warm-Up Rounds',
    phase: 'Warm-Up Rounds',
    blocks: makeBlocks(
      '1–2 warm-up Meds (company patterns)',
      'Revise trade-offs from HLD READMEs',
      'Live interview rounds / referral follow-ups',
      'Log every asked question → ideal answer'
    ),
  },
  {
    day: 30,
    date: '2027-01-19',
    displayDate: 'Jan 19',
    weekday: 'Tue',
    level: 6,
    levelTitle: 'Warm-Up Rounds',
    phase: 'Warm-Up Rounds',
    blocks: makeBlocks(
      '1–2 warm-up Meds (Graph/DP brush-up)',
      'Rapid LLD pattern check (Strategy/Observer/State)',
      'Live interview rounds / Tier 2 outreach',
      'Patch gaps & review notes'
    ),
  },
  {
    day: 31,
    date: '2027-01-20',
    displayDate: 'Jan 20',
    weekday: 'Wed',
    level: 6,
    levelTitle: 'Warm-Up Rounds',
    phase: 'Warm-Up Rounds',
    blocks: makeBlocks(
      '1–2 warm-up Meds (confidence set)',
      'Calm skim of 1-page cheat sheets',
      'Full interview launch wave active',
      'Review 31-day progress & celebrate consistency'
    ),
  },
];
