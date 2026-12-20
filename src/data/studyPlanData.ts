import type { StudyBlock, StudyDay } from '@/types/dashboard';

function makeBlocks(a: string, b: string, c: string, d: string): StudyBlock[] {
  return [
    {
      key: 'A',
      label: 'Block A',
      category: 'DSA',
      task: a,
      durationLabel: '2.5–3h',
    },
    {
      key: 'B',
      label: 'Block B',
      category: 'CS / SQL / SD / CN / Linux',
      task: b,
      durationLabel: '2h',
    },
    {
      key: 'C',
      label: 'Block C',
      category: 'Dev / LLD / AWS / Projects',
      task: c,
      durationLabel: '2h',
    },
    {
      key: 'D',
      label: 'Block D',
      category: 'Revision & Output',
      task: d,
      durationLabel: '45–60m',
    },
  ];
}

export const STUDY_PLAN_DAYS: StudyDay[] = [
  {
    day: 1,
    date: '2026-12-21',
    displayDate: 'Dec 21',
    weekday: 'Mon',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Lock language, Big-O, maths, recursion basics, hashing, sorting',
      'OOP 4 pillars, interfaces vs. abstract, composition',
      'Git workflows, setup GitHub prep repo & deploy Dashboard v1 on Vercel',
      'Setup Miss Log + 30-min OOP flash recall'
    ),
  },
  {
    day: 2,
    date: '2026-12-22',
    displayDate: 'Dec 22',
    weekday: 'Tue',
    phase: 'Core Prep',
    blocks: makeBlocks(
      "Arrays Easy → Medium (Kadane's, DNF, prefix sum, 2-Sum, subarrays)",
      'SQL Commands 1–10 (SELECT → COUNT/SUM/AVG)',
      'HTML (10) + CSS/Tailwind (12) rapid audit (focus weak gaps only)',
      'Re-code 2 missed Array problems'
    ),
  },
  {
    day: 3,
    date: '2026-12-23',
    displayDate: 'Dec 23',
    weekday: 'Wed',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Arrays Hard (3/4-Sum, intervals, merge sorted, count inversions)',
      'SQL Commands 11–20 (CASE, CTE, ROW_NUMBER, DDL/DML)',
      'JS Deep Recap (closures, this, Event Loop, Promises, async/await)',
      'Solve 5 LeetCode SQL / HackerRank queries'
    ),
  },
  {
    day: 4,
    date: '2026-12-24',
    displayDate: 'Dec 24',
    weekday: 'Thu',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Binary Search 1D & Rotated Array + Bounds',
      'DB Theory: Schema, keys, Normalization 1NF–BCNF, ACID',
      'TypeScript essentials + React Hooks/Context/Router/Custom Hooks',
      'Explain Normalization + Event Loop aloud'
    ),
  },
  {
    day: 5,
    date: '2026-12-25',
    displayDate: 'Dec 25',
    weekday: 'Fri',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'BS on Answers (Koko, Cows, Book Allocation) + 2D Matrix BS',
      'DB Theory: B/B+ Tree Indexes, locking, concurrency, EXPLAIN, Postgres vs. Mongo',
      'Next.js (App Router, SSR/CSR, Server Components) + UI drill (Debounced Search + Modal)',
      'Weekly Miss Log review (Days 1–4)'
    ),
  },
  {
    day: 6,
    date: '2026-12-26',
    displayDate: 'Dec 26',
    weekday: 'Sat',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Strings (basic/medium + KMP/Rabin-Karp overview) + Bit Manipulation',
      'OS: Processes vs. threads, PCB, scheduling (FCFS/SJF/RR)',
      'REST APIs (all 20 items: methods, status codes, headers, pagination, versioning, idempotency)',
      'Timed mini-OA: 2 Easy/Med (45 min)'
    ),
  },
  {
    day: 7,
    date: '2026-12-27',
    displayDate: 'Dec 27',
    weekday: 'Sun',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Mock OA #1 (2 Med in 75 min) + re-solve weak Array/BS/String items',
      'OS: Deadlocks (4 conditions), mutex, semaphores, Producer-Consumer',
      'LLD Basics: Clean code, DRY/KISS/YAGNI, SOLID principles',
      'Review Week 1 errors + light rest evening'
    ),
  },
  {
    day: 8,
    date: '2026-12-28',
    displayDate: 'Dec 28',
    weekday: 'Mon',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Linked Lists (1D/DLL, reversal, Floyd cycle, merge, K-groups)',
      'OS: Paging, segmentation, virtual memory, LRU replacement',
      'Design Patterns: Strategy, Factory, Observer, State, Singleton, Command, Decorator',
      'Draw class diagram for Parking Lot'
    ),
  },
  {
    day: 9,
    date: '2026-12-29',
    displayDate: 'Dec 29',
    weekday: 'Tue',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Two Pointers + Sliding Window (Med & Hard — min window substring)',
      'CN 1–10 (OSI, TCP/IP, IP/CIDR, MAC/ARP, DNS, DHCP, TCP/UDP, 3-way handshake, sockets)',
      'Machine Coding #1: Build Parking Lot (runnable + Strategy pricing)',
      '20-min OS/CN rapid Q&A'
    ),
  },
  {
    day: 10,
    date: '2026-12-30',
    displayDate: 'Dec 30',
    weekday: 'Wed',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Stacks & Queues + Monotonic Stack (NGE, Histogram, Sliding Max)',
      'CN 11–20 (HTTP/HTTPS, TLS, NAT, Routing, Switches/Routers, Firewalls, VPN, LB, Latency/BW)',
      'Node.js/Express + FastAPI recap (middleware, routing, MVC, error handling)',
      'Review Parking Lot code for SOLID violations'
    ),
  },
  {
    day: 11,
    date: '2026-12-31',
    displayDate: 'Dec 31',
    weekday: 'Thu',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Recursion & Backtracking (subsets, combos, N-Queens, Word Search)',
      'Linux 1–20 (filesystem, chmod/chown, grep/find, pipes, ps/kill, bash, cron, SSH, curl/netstat, systemd)',
      'Web Security (all 12: Auth/Authz, JWT, OAuth2, bcrypt, CORS, SQLi, XSS, CSRF, Rate Limit, OWASP Top 10)',
      'Quick 2026 recap + Miss Log cleanup'
    ),
  },
  {
    day: 12,
    date: '2027-01-01',
    displayDate: 'Jan 1',
    weekday: 'Fri',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Heaps / Priority Queue (Top-K, Merge K Lists, Median stream)',
      'System Design 1–10 (scaling, LB, Redis caching, CDN, sharding, replication, CAP, consistency, consistent hashing, queues)',
      'Machine Coding #2: Build Splitwise (equal/exact/percent + debt simplification)',
      'Explain "What happens when you type google.com?" end-to-end'
    ),
  },
  {
    day: 13,
    date: '2027-01-02',
    displayDate: 'Jan 2',
    weekday: 'Sat',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Greedy Algorithms (intervals, N meetings, Jump Game, Candy)',
      'System Design 11–20 (rate limiting, API gateway, monolith vs micro, SQL/NoSQL, indexing, proxies, health checks, idempotency, Bloom filters, 2PC)',
      'Machine Coding #3: Build LRU Cache + Token Bucket Rate Limiter',
      'Timed mini-OA: 2 Med (60 min)'
    ),
  },
  {
    day: 14,
    date: '2027-01-03',
    displayDate: 'Jan 3',
    weekday: 'Sun',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Mock OA #2 (90 min: 2 coding + SQL/CS MCQs) + analyze',
      'Microservices 1–10 (DDD, API gateway, discovery, sync/async, REST/gRPC, Kafka/RabbitMQ, event-driven, DB/service, Saga)',
      'Project #1 Hardening (PeerLearn / CollabMatch): schema doc + API validation + error handling',
      'Re-solve top 4 Miss Log problems'
    ),
  },
  {
    day: 15,
    date: '2027-01-04',
    displayDate: 'Jan 4',
    weekday: 'Mon',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Binary Trees Part 1 (DFS/BFS traversals, views, height, diameter)',
      'Microservices 11–20 (CQRS, Event Sourcing, Circuit Breaker, retries/timeouts, Docker, K8s overview, Service Mesh, tracing, monitoring)',
      'Docker & Compose: Containerize Project #1 (API + DB/Redis)',
      'Rehearse 1-min explanation of CAP, Redis & Kafka'
    ),
  },
  {
    day: 16,
    date: '2027-01-05',
    displayDate: 'Jan 5',
    weekday: 'Tue',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Binary Trees Part 2 (LCA, max path sum, serialize, burn tree)',
      'HLD Case Study #1: URL Shortener + Rate Limiter (1-page diagram + capacity math)',
      'Testing & CI/CD: Add Jest/pytest unit & API tests + GitHub Actions workflow to Project #1',
      'Verify CI passes green on GitHub'
    ),
  },
  {
    day: 17,
    date: '2027-01-06',
    displayDate: 'Jan 6',
    weekday: 'Wed',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'BSTs (validate, insert/delete, Kth smallest, LCA, Iterator, recover)',
      'HLD Case Study #2: Real-Time Chat & Notification Service (map to Socket.IO/WebRTC)',
      'AWS Day 1: Shared Responsibility, IAM, EC2, S3 (+ pre-signed URLs), VPC basics',
      'Explain Project #1 architecture in 3 min aloud'
    ),
  },
  {
    day: 18,
    date: '2027-01-07',
    displayDate: 'Jan 7',
    weekday: 'Thu',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Tries (Insert/Search/StartsWith, Trie II, max XOR overview) + Graph intro',
      'SDLC, Agile/Scrum, Coupling/Cohesion + GraphQL / gRPC / Webhooks / OpenAPI overview',
      'AWS Day 2: Lambda, RDS vs. DynamoDB, ElastiCache, CloudFront, SQS/SNS, CloudWatch/CloudTrail',
      'Update 1-page HLD README for Project #1'
    ),
  },
  {
    day: 19,
    date: '2027-01-08',
    displayDate: 'Jan 8',
    weekday: 'Fri',
    phase: 'Core Prep',
    blocks: makeBlocks(
      'Graphs BFS & DFS (components, islands, flood fill, cycle detection, bipartite)',
      'AI Engineering Day: LLM APIs, structured outputs, RAG pipeline, embeddings, Agents/MCP overview',
      'Project #2 Upgrade: Add 1 small LLM/RAG API feature + 20-case failure evaluation table + live deploy',
      'Practice reviewing a buggy AI-generated function'
    ),
  },
  {
    day: 20,
    date: '2027-01-09',
    displayDate: 'Jan 9',
    weekday: 'Sat',
    phase: 'Revision Blitz',
    blocks: makeBlocks(
      "Graphs Topo Sort (Kahn's, Course Schedule) + Dijkstra Shortest Path",
      'Revision Blitz: SQL joins/CTEs/windows + ACID + Indexing + Mongo aggregation',
      'Machine Coding #4: BookMyShow (seat locking) OR Elevator System',
      'Timed Graph/Tree drill (2 problems, 55 min)'
    ),
  },
  {
    day: 21,
    date: '2027-01-10',
    displayDate: 'Jan 10',
    weekday: 'Sun',
    phase: 'Revision Blitz',
    blocks: makeBlocks(
      "Union-Find (DSU) + Kruskal's MST + Mock OA #3",
      'Revision Blitz: OS (deadlocks, paging, threads) + CN (TCP, TLS, DNS, HTTP)',
      '1-Page ATS Resume Finalization: quantify impact, clean GitHub pinned repos, live URLs',
      'Prepare 8–10 STAR stories (3 min each)'
    ),
  },
  {
    day: 22,
    date: '2027-01-11',
    displayDate: 'Jan 11',
    weekday: 'Mon',
    phase: 'Mock & Launch',
    blocks: makeBlocks(
      'DP Part 1: 1D DP (climbing stairs, rob, frog jump) + 2D Grid DP',
      'Revision Blitz: APIs, Auth/JWT/OAuth2, OWASP Top 10, Linux CLI',
      'Full Mock #1: 45-min live DSA (out loud) + 15-min debrief',
      'Write mistakes in Mock Log + fix weak patterns'
    ),
  },
  {
    day: 23,
    date: '2027-01-12',
    displayDate: 'Jan 12',
    weekday: 'Tue',
    phase: 'Mock & Launch',
    blocks: makeBlocks(
      'DP Part 2: Subsequences / Knapsack / Coin Change / Target Sum',
      'Revision Blitz: System Design trade-offs + AWS cheat sheet',
      'Full Mock #2: 60–90 min Machine Coding (timed from blank folder) + code critique',
      'Start Tier 1 referral DMs & applications batch'
    ),
  },
  {
    day: 24,
    date: '2027-01-13',
    displayDate: 'Jan 13',
    weekday: 'Wed',
    phase: 'Mock & Launch',
    blocks: makeBlocks(
      'DP Part 3: Strings (LCS, Edit Distance, Palindromes) + Stocks',
      'Revision Blitz: OOP + Project #1 & #2 deep-dive defense ("why X over Y?")',
      'Full Mock #3: Core CS + Project Deep Dive + Behavioral STAR round (record yourself)',
      'Watch recording, trim filler words/vague "we"'
    ),
  },
  {
    day: 25,
    date: '2027-01-14',
    displayDate: 'Jan 14',
    weekday: 'Thu',
    phase: 'Mock & Launch',
    blocks: makeBlocks(
      'DP Part 4: LIS + Partition/MCM overview + Weakest Pattern Catch-up',
      'Final OA warm-up: debugging code + reading/predicting outputs',
      'Full Mock #4: Mixed DSA (1 Med + 1 Med-Hard) + HLD mini-question (20 min)',
      'Freeze new topics; keep only Miss Log + 1-page cheat sheets'
    ),
  },
  {
    day: 26,
    date: '2027-01-15',
    displayDate: 'Jan 15',
    weekday: 'Fri',
    phase: 'Mock & Launch',
    milestone: 'Target Readiness Day',
    blocks: makeBlocks(
      'Target Readiness Day: 2 light revision Meds + calm review',
      'Skim 1-page cheat sheets (SQL, OS, CN, SOLID, AWS, SD)',
      'Launch Round Window Opens: Submit Tier 1/2 apps, follow up referrals, do first warm-up OAs',
      'Early sleep, calm confidence, prep interview desk/mic'
    ),
  },
  {
    day: 27,
    date: '2027-01-16',
    displayDate: 'Jan 16',
    weekday: 'Sat',
    phase: 'Warm-Up Rounds',
    blocks: makeBlocks(
      '1–2 warm-up Meds (Miss Log queue only)',
      'Company-tagged SQL/OS/CN rapid cards',
      'Warm-up OA / recruiter screen prep',
      'Update post-interview question log'
    ),
  },
  {
    day: 28,
    date: '2027-01-17',
    displayDate: 'Jan 17',
    weekday: 'Sun',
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
    phase: 'Warm-Up Rounds',
    blocks: makeBlocks(
      '1–2 warm-up Meds (company patterns)',
      'Revise trade-offs from your HLD READMEs',
      'Live interview rounds / referral follow-ups',
      'Log every asked question -> ideal answer'
    ),
  },
  {
    day: 30,
    date: '2027-01-19',
    displayDate: 'Jan 19',
    weekday: 'Tue',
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
    phase: 'Warm-Up Rounds',
    blocks: makeBlocks(
      '1–2 warm-up Meds (confidence set)',
      'Calm skim of 1-page cheat sheets',
      'Full interview launch wave active',
      'Review 31-day progress & celebrate consistency'
    ),
  },
];
