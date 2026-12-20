import type { Priority, SyllabusModule, SyllabusTopic } from '@/types/dashboard';

function makeTopic(
  moduleId: string,
  index: number,
  group: string,
  title: string,
  priority: Priority,
  subtext?: string
): SyllabusTopic {
  const padded = String(index).padStart(2, '0');
  const topic: SyllabusTopic = {
    id: `${moduleId}-${padded}`,
    moduleId,
    title,
    priority,
    group,
  };
  if (subtext !== undefined) {
    topic.subtext = subtext;
  }
  return topic;
}

export const SYLLABUS_MODULES: SyllabusModule[] = [
  {
    id: 'j01',
    number: 1,
    title: 'Core Java Full',
    shortTitle: 'Core Java',
    description: 'Level 1 (Days 1–5): full Java mastery for coding rounds',
    defaultPriority: 'P0',
    accentHint: '#F48FB1',
    topics: [
      // Basics & Flow
      makeTopic('j01', 1, 'Basics & Flow', 'JDK vs. JRE vs. JVM & Bytecode', 'P0'),
      makeTopic('j01', 2, 'Basics & Flow', 'Primitive Types, Casting & Operators', 'P0'),
      makeTopic('j01', 3, 'Basics & Flow', 'Conditionals, Loops & Switch Expressions', 'P0'),
      makeTopic('j01', 4, 'Basics & Flow', 'Methods, Pass-by-Value & Recursion Basics', 'P0'),
      makeTopic('j01', 5, 'Basics & Flow', 'Arrays (1D, 2D) & Jagged Arrays', 'P0'),
      makeTopic(
        'j01',
        6,
        'Basics & Flow',
        'Strings, String Pool, StringBuilder & StringBuffer',
        'P0'
      ),
      // Core Mechanics
      makeTopic('j01', 7, 'Core Mechanics', 'Wrapper Classes & Autoboxing/Unboxing', 'P0'),
      makeTopic(
        'j01',
        8,
        'Core Mechanics',
        'Packages & Access Modifiers',
        'P0',
        'public / protected / default / private'
      ),
      makeTopic(
        'j01',
        9,
        'Core Mechanics',
        'Exception Handling',
        'P0',
        'try/catch/finally, Checked vs. Unchecked, Custom'
      ),
      makeTopic(
        'j01',
        10,
        'Core Mechanics',
        'Memory Model',
        'P0',
        'Stack vs. Heap, String Pool & GC Basics'
      ),
      makeTopic(
        'j01',
        11,
        'Core Mechanics',
        'Fast I/O',
        'P1',
        'Scanner, BufferedReader, StringTokenizer'
      ),
      makeTopic('j01', 12, 'Core Mechanics', 'Big-O Time & Space Complexity', 'P0'),
      makeTopic(
        'j01',
        13,
        'Core Mechanics',
        'Basic Maths',
        'P0',
        'GCD, Primes, Sieve, Divisors, Palindrome'
      ),
      makeTopic(
        'j01',
        14,
        'Core Mechanics',
        'Sorting Algorithms',
        'P0',
        'Insertion, Merge, Quick, Arrays.sort'
      ),
      // Collections & Modern Java
      makeTopic(
        'j01',
        15,
        'Collections & Modern Java',
        'ArrayList & LinkedList Internals',
        'P0'
      ),
      makeTopic(
        'j01',
        16,
        'Collections & Modern Java',
        'HashSet, LinkedHashSet & TreeSet',
        'P0'
      ),
      makeTopic(
        'j01',
        17,
        'Collections & Modern Java',
        'HashMap Internals',
        'P0',
        'Hashing, Buckets, Load Factor, Treeification'
      ),
      makeTopic(
        'j01',
        18,
        'Collections & Modern Java',
        'PriorityQueue, ArrayDeque & Stack Usage',
        'P0'
      ),
      makeTopic(
        'j01',
        19,
        'Collections & Modern Java',
        'Comparable vs. Comparator',
        'P0',
        'Custom Sorting'
      ),
      makeTopic(
        'j01',
        20,
        'Collections & Modern Java',
        'Generics Basics',
        'P1',
        '<T>, Wildcards'
      ),
      makeTopic(
        'j01',
        21,
        'Collections & Modern Java',
        'Lambdas, Functional Interfaces & Streams API',
        'P1',
        'map / filter / collect'
      ),
      makeTopic(
        'j01',
        22,
        'Collections & Modern Java',
        'Multithreading Basics',
        'P1',
        'Thread, Runnable, synchronized, volatile'
      ),
    ],
  },
  {
    id: 'j02',
    number: 2,
    title: 'Java OOPs & LLD',
    shortTitle: 'Java OOPs & LLD',
    description:
      'Level 2 (Days 6–9): OOPs mastery, SOLID, patterns & machine coding',
    defaultPriority: 'P0',
    accentHint: '#A78BFA',
    topics: [
      // OOPs Foundations
      makeTopic(
        'j02',
        1,
        'OOPs Foundations',
        'Classes, Objects & Reference Variables',
        'P0'
      ),
      makeTopic(
        'j02',
        2,
        'OOPs Foundations',
        'Constructors, Overloading & Chaining',
        'P0',
        'this() / super()'
      ),
      makeTopic(
        'j02',
        3,
        'OOPs Foundations',
        'this, super, static & final Keywords',
        'P0'
      ),
      makeTopic(
        'j02',
        4,
        'OOPs Foundations',
        'Encapsulation',
        'P0',
        'Getters/Setters, Validation, Invariants'
      ),
      makeTopic(
        'j02',
        5,
        'OOPs Foundations',
        'Inheritance',
        'P0',
        'Single, Multilevel, Hierarchical, Diamond Problem'
      ),
      makeTopic(
        'j02',
        6,
        'OOPs Foundations',
        'Abstraction',
        'P0',
        'Abstract Classes vs. Interfaces, Java 8 default/static'
      ),
      makeTopic(
        'j02',
        7,
        'OOPs Foundations',
        'Polymorphism',
        'P0',
        'Compile-Time Overloading vs. Runtime Overriding'
      ),
      makeTopic(
        'j02',
        8,
        'OOPs Foundations',
        'Covariant Return Types & Method Hiding',
        'P0'
      ),
      makeTopic(
        'j02',
        9,
        'OOPs Foundations',
        'Composition (HAS-A) vs. Inheritance (IS-A)',
        'P0'
      ),
      makeTopic(
        'j02',
        10,
        'OOPs Foundations',
        'Immutable Classes',
        'P0',
        'like String — Design Recipe'
      ),
      makeTopic(
        'j02',
        11,
        'OOPs Foundations',
        'Object Class Contract',
        'P0',
        'toString, equals, hashCode, clone'
      ),
      makeTopic('j02', 12, 'OOPs Foundations', 'Shallow Copy vs. Deep Copy', 'P0'),
      makeTopic(
        'j02',
        13,
        'OOPs Foundations',
        'Enums, Records & Sealed Classes Overview',
        'P1'
      ),
      // Design Principles & Patterns
      makeTopic(
        'j02',
        14,
        'Design Principles & Patterns',
        'Clean Code, DRY, KISS & YAGNI',
        'P0'
      ),
      makeTopic(
        'j02',
        15,
        'Design Principles & Patterns',
        'SOLID Principles',
        'P0',
        'SRP, OCP, LSP, ISP, DIP'
      ),
      makeTopic(
        'j02',
        16,
        'Design Principles & Patterns',
        'Models / Services / Repositories Layering',
        'P0'
      ),
      makeTopic(
        'j02',
        17,
        'Design Principles & Patterns',
        'Strategy & Factory Patterns',
        'P0'
      ),
      makeTopic(
        'j02',
        18,
        'Design Principles & Patterns',
        'Observer & State Patterns',
        'P0'
      ),
      makeTopic(
        'j02',
        19,
        'Design Principles & Patterns',
        'Singleton (Thread-Safe DCL) & Decorator/Command',
        'P0'
      ),
      // Machine Coding Builds
      makeTopic(
        'j02',
        20,
        'Machine Coding Builds',
        'Build #1 — Parking Lot',
        'P0',
        'Strategy Pricing, Ticketing'
      ),
      makeTopic(
        'j02',
        21,
        'Machine Coding Builds',
        'Build #2 — Splitwise',
        'P0',
        'Equal/Exact/Percent + Simplify Debts'
      ),
      makeTopic(
        'j02',
        22,
        'Machine Coding Builds',
        'Build #3 — Rate Limiter & LRU Cache',
        'P0',
        'Token Bucket'
      ),
      makeTopic(
        'j02',
        23,
        'Machine Coding Builds',
        'Build #4 — BookMyShow or Elevator',
        'P0',
        'Seat Locking'
      ),
    ],
  },
  {
    id: 'j03',
    number: 3,
    title: 'DSA Patterns in Java',
    shortTitle: 'DSA Patterns',
    description:
      'Levels 3–5 (Days 10–25): daily Java problem-solving patterns',
    defaultPriority: 'P0',
    accentHint: '#FF6B2C',
    topics: [
      // Linear & Search
      makeTopic(
        'j03',
        1,
        'Linear & Search',
        'Arrays Easy–Medium',
        'P0',
        "Kadane's, DNF, Prefix Sum, 2-Sum"
      ),
      makeTopic(
        'j03',
        2,
        'Linear & Search',
        'Arrays Hard',
        'P0',
        '3/4-Sum, Intervals, Inversions, Matrix'
      ),
      makeTopic(
        'j03',
        3,
        'Linear & Search',
        'Strings',
        'P0',
        'Anagrams, Palindromes, Roman, Substrings'
      ),
      makeTopic(
        'j03',
        4,
        'Linear & Search',
        'String Matching Overview',
        'P2',
        'KMP / Rabin-Karp'
      ),
      makeTopic(
        'j03',
        5,
        'Linear & Search',
        'Hashing',
        'P0',
        'Frequency Maps, Sets, Longest Consecutive'
      ),
      makeTopic(
        'j03',
        6,
        'Linear & Search',
        'Two Pointers',
        'P0',
        'Partitioning, Fast/Slow'
      ),
      makeTopic(
        'j03',
        7,
        'Linear & Search',
        'Sliding Window',
        'P0',
        'Fixed & Variable, Min Window Substring'
      ),
      makeTopic(
        'j03',
        8,
        'Linear & Search',
        'Binary Search 1D & Rotated Sorted Arrays',
        'P0'
      ),
      makeTopic(
        'j03',
        9,
        'Linear & Search',
        'Binary Search on Answers & 2D BS',
        'P0',
        'Koko, Cows, Book Allocation'
      ),
      // Recursion & Structures
      makeTopic(
        'j03',
        10,
        'Recursion & Structures',
        'Recursion',
        'P0',
        'Pick/Not-Pick, Subsequences, Power Set, Combos'
      ),
      makeTopic(
        'j03',
        11,
        'Recursion & Structures',
        'Backtracking',
        'P0',
        'Subsets, Permutations, N-Queens, Sudoku, Word Search'
      ),
      makeTopic(
        'j03',
        12,
        'Recursion & Structures',
        'Linked Lists',
        'P0',
        'Singly, Doubly, Reverse, Floyd Cycle, Merge, K-Groups'
      ),
      makeTopic(
        'j03',
        13,
        'Recursion & Structures',
        'Stacks & Queues',
        'P0',
        'Impl, Pre/In/Post-fix Conversions'
      ),
      makeTopic(
        'j03',
        14,
        'Recursion & Structures',
        'Monotonic Stack/Queue',
        'P0',
        'NGE, Histogram, Sliding Window Max'
      ),
      makeTopic(
        'j03',
        15,
        'Recursion & Structures',
        'Heaps / PriorityQueue',
        'P0',
        'Top-K, Merge K Lists, Median Stream'
      ),
      makeTopic(
        'j03',
        16,
        'Recursion & Structures',
        'Greedy',
        'P0',
        'Intervals, N Meetings, Jump Game, Candy'
      ),
      makeTopic(
        'j03',
        17,
        'Recursion & Structures',
        'Bit Manipulation',
        'P0',
        'AND/OR/XOR, Single Number, Power Set'
      ),
      // Trees, Graphs & DP
      makeTopic(
        'j03',
        18,
        'Trees, Graphs & DP',
        'Binary Trees 1',
        'P0',
        'DFS/BFS, Views, Height, Diameter'
      ),
      makeTopic(
        'j03',
        19,
        'Trees, Graphs & DP',
        'Binary Trees 2',
        'P0',
        'LCA, Max Path Sum, Serialize, Burn Tree'
      ),
      makeTopic(
        'j03',
        20,
        'Trees, Graphs & DP',
        'BSTs',
        'P0',
        'Validate, CRUD, Kth Smallest, LCA, Iterator, Recover'
      ),
      makeTopic(
        'j03',
        21,
        'Trees, Graphs & DP',
        'Tries',
        'P1',
        'Insert/Search/StartsWith, Max XOR'
      ),
      makeTopic(
        'j03',
        22,
        'Trees, Graphs & DP',
        'Graphs BFS & DFS',
        'P0',
        'Components, Flood Fill, Cycle, Bipartite'
      ),
      makeTopic(
        'j03',
        23,
        'Trees, Graphs & DP',
        'Topological Sort',
        'P0',
        "DFS, Kahn's BFS, Course Schedule"
      ),
      makeTopic(
        'j03',
        24,
        'Trees, Graphs & DP',
        "Dijkstra's Shortest Path",
        'P0',
        '+ 0-1 BFS'
      ),
      makeTopic(
        'j03',
        25,
        'Trees, Graphs & DP',
        'Bellman-Ford & Floyd-Warshall Overview',
        'P1'
      ),
      makeTopic(
        'j03',
        26,
        'Trees, Graphs & DP',
        'Union-Find / DSU',
        'P0',
        "Rank/Size, Kruskal's MST, Prim's"
      ),
      makeTopic(
        'j03',
        27,
        'Trees, Graphs & DP',
        'DP 1D',
        'P0',
        'Climbing Stairs, House Robber, Frog Jump'
      ),
      makeTopic(
        'j03',
        28,
        'Trees, Graphs & DP',
        'DP 2D Grids',
        'P0',
        'Paths, Min Sum, Cherry Pickup'
      ),
      makeTopic(
        'j03',
        29,
        'Trees, Graphs & DP',
        'DP Subsequences',
        'P0',
        'Knapsack, Coin Change, Target Sum'
      ),
      makeTopic(
        'j03',
        30,
        'Trees, Graphs & DP',
        'DP Strings',
        'P0',
        'LCS, Edit Distance, Palindromes'
      ),
      makeTopic(
        'j03',
        31,
        'Trees, Graphs & DP',
        'DP Stocks, LIS & Partition/MCM Overview',
        'P1'
      ),
    ],
  },
  {
    id: 'j04',
    number: 4,
    title: 'SQL & DBMS',
    shortTitle: 'SQL & DBMS',
    description: 'SQL commands, classic interview queries, schema & transactions',
    defaultPriority: 'P0',
    accentHint: '#34D399',
    topics: [
      // SQL Commands
      makeTopic(
        'j04',
        1,
        'SQL Commands',
        'SELECT, WHERE, ORDER BY, DISTINCT & LIMIT',
        'P0'
      ),
      makeTopic(
        'j04',
        2,
        'SQL Commands',
        'GROUP BY, HAVING & Aggregates',
        'P0',
        'COUNT / SUM / AVG / MIN / MAX'
      ),
      makeTopic(
        'j04',
        3,
        'SQL Commands',
        'Joins',
        'P0',
        'INNER, LEFT, RIGHT, FULL, SELF'
      ),
      makeTopic(
        'j04',
        4,
        'SQL Commands',
        'CASE WHEN & Subqueries',
        'P0',
        'Correlated vs. Non-Correlated'
      ),
      makeTopic(
        'j04',
        5,
        'SQL Commands',
        'WITH (CTE) Common Table Expressions',
        'P0'
      ),
      makeTopic(
        'j04',
        6,
        'SQL Commands',
        'Window Functions',
        'P0',
        'ROW_NUMBER, RANK, DENSE_RANK, OVER'
      ),
      makeTopic(
        'j04',
        7,
        'SQL Commands',
        'DML',
        'P0',
        'INSERT INTO, UPDATE, DELETE'
      ),
      makeTopic(
        'j04',
        8,
        'SQL Commands',
        'DDL',
        'P0',
        'CREATE, ALTER, DROP, CREATE INDEX'
      ),
      // Classic Interview Queries
      makeTopic(
        'j04',
        9,
        'Classic Interview Queries',
        'Second / Nth Highest Salary',
        'P0'
      ),
      makeTopic(
        'j04',
        10,
        'Classic Interview Queries',
        'Finding & Removing Duplicate Rows',
        'P0'
      ),
      makeTopic(
        'j04',
        11,
        'Classic Interview Queries',
        'Running Totals & Moving Averages',
        'P0'
      ),
      makeTopic(
        'j04',
        12,
        'Classic Interview Queries',
        'Employees Earning More Than Managers',
        'P0'
      ),
      // DBMS Theory
      makeTopic(
        'j04',
        13,
        'DBMS Theory',
        'ER Modeling, Schema & Relationships',
        'P0',
        '1:1, 1:N, M:N'
      ),
      makeTopic(
        'j04',
        14,
        'DBMS Theory',
        'Keys',
        'P0',
        'Primary, Foreign, Candidate, Super'
      ),
      makeTopic(
        'j04',
        15,
        'DBMS Theory',
        'Normalization',
        'P0',
        '1NF, 2NF, 3NF, BCNF'
      ),
      makeTopic('j04', 16, 'DBMS Theory', 'ACID Properties', 'P0'),
      makeTopic(
        'j04',
        17,
        'DBMS Theory',
        'Transactions, Isolation Levels & Concurrency/Locking',
        'P0'
      ),
      makeTopic(
        'j04',
        18,
        'DBMS Theory',
        'Indexes',
        'P0',
        'B/B+ Trees, Clustered vs. Non-Clustered'
      ),
      makeTopic(
        'j04',
        19,
        'DBMS Theory',
        'Query Optimization',
        'P0',
        'EXPLAIN, N+1 Problem'
      ),
      makeTopic(
        'j04',
        20,
        'DBMS Theory',
        'SQL vs. NoSQL & MongoDB Aggregation Basics',
        'P1'
      ),
      makeTopic('j04', 21, 'DBMS Theory', 'PostgreSQL Essentials', 'P1'),
    ],
  },
  {
    id: 'j05',
    number: 5,
    title: 'OS & Computer Networks',
    shortTitle: 'OS & Networks',
    description: 'Core CS theory asked in OAs & Hiring Manager rounds',
    defaultPriority: 'P0',
    accentHint: '#60A5FA',
    topics: [
      // Operating Systems
      makeTopic('j05', 1, 'Operating Systems', 'Processes vs. Threads', 'P0'),
      makeTopic('j05', 2, 'Operating Systems', 'PCB & Context Switching', 'P0'),
      makeTopic(
        'j05',
        3,
        'Operating Systems',
        'CPU Scheduling',
        'P0',
        'FCFS, SJF, Round Robin, Priority'
      ),
      makeTopic(
        'j05',
        4,
        'Operating Systems',
        'Synchronization',
        'P0',
        'Critical Section, Mutex, Semaphores, Producer-Consumer'
      ),
      makeTopic(
        'j05',
        5,
        'Operating Systems',
        'Deadlocks',
        'P0',
        '4 Coffman Conditions, Prevention & Avoidance'
      ),
      makeTopic(
        'j05',
        6,
        'Operating Systems',
        'Memory Management',
        'P0',
        'Paging, Segmentation, Virtual Memory'
      ),
      makeTopic(
        'j05',
        7,
        'Operating Systems',
        'Page Faults, Thrashing & LRU Page Replacement',
        'P0'
      ),
      // Computer Networks
      makeTopic(
        'j05',
        8,
        'Computer Networks',
        'OSI (7 Layers) vs. TCP/IP (4 Layers)',
        'P0'
      ),
      makeTopic(
        'j05',
        9,
        'Computer Networks',
        'DNS Resolution & Ports/Sockets',
        'P0'
      ),
      makeTopic('j05', 10, 'Computer Networks', 'TCP vs. UDP', 'P0'),
      makeTopic(
        'j05',
        11,
        'Computer Networks',
        '3-Way Handshake & 4-Way Teardown',
        'P0'
      ),
      makeTopic(
        'j05',
        12,
        'Computer Networks',
        'Congestion & Flow Control Basics',
        'P1'
      ),
      makeTopic(
        'j05',
        13,
        'Computer Networks',
        'HTTP vs. HTTPS & TLS Handshake Overview',
        'P0'
      ),
      makeTopic(
        'j05',
        14,
        'Computer Networks',
        'Latency vs. Bandwidth/Throughput',
        'P1'
      ),
      makeTopic(
        'j05',
        15,
        'Computer Networks',
        'Load Balancers & Reverse Proxy Basics',
        'P1'
      ),
      makeTopic(
        'j05',
        16,
        'Computer Networks',
        'End-to-End Trace: What happens when you type google.com?',
        'P0'
      ),
    ],
  },
  {
    id: 'j06',
    number: 6,
    title: 'Backend & Web Security',
    shortTitle: 'Backend & Security',
    description: 'APIs, Auth/JWT, OWASP Top 10 & your project backend stack',
    defaultPriority: 'P0',
    accentHint: '#FBBF24',
    topics: [
      // REST & APIs
      makeTopic('j06', 1, 'REST & APIs', 'REST Architecture & Principles', 'P0'),
      makeTopic(
        'j06',
        2,
        'REST & APIs',
        'HTTP Methods & Status Codes',
        'P0',
        'GET / POST / PUT / PATCH / DELETE'
      ),
      makeTopic(
        'j06',
        3,
        'REST & APIs',
        'Headers, JSON, Query vs. Path Params',
        'P0'
      ),
      makeTopic(
        'j06',
        4,
        'REST & APIs',
        'Pagination & Versioning',
        'P1',
        'Offset vs. Cursor'
      ),
      makeTopic('j06', 5, 'REST & APIs', 'Idempotency in APIs', 'P0'),
      makeTopic('j06', 6, 'REST & APIs', 'Rate Limiting & CORS', 'P0'),
      makeTopic('j06', 7, 'REST & APIs', 'Webhooks & OpenAPI Overview', 'P1'),
      // Web Security
      makeTopic(
        'j06',
        8,
        'Web Security',
        'Authentication vs. Authorization (RBAC)',
        'P0'
      ),
      makeTopic(
        'j06',
        9,
        'Web Security',
        'Session vs. JWT',
        'P0',
        'Structure, Refresh Tokens, Storage'
      ),
      makeTopic('j06', 10, 'Web Security', 'OAuth 2.0 Flow Overview', 'P1'),
      makeTopic(
        'j06',
        11,
        'Web Security',
        'Password Hashing',
        'P0',
        'bcrypt / Argon2 + Salt'
      ),
      makeTopic(
        'j06',
        12,
        'Web Security',
        'Input Validation & Sanitization',
        'P0'
      ),
      makeTopic(
        'j06',
        13,
        'Web Security',
        'SQL Injection Prevention',
        'P0',
        'Parameterized Queries'
      ),
      makeTopic('j06', 14, 'Web Security', 'XSS & CSRF Prevention', 'P0'),
      makeTopic('j06', 15, 'Web Security', 'OWASP Top 10 Overview', 'P1'),
      // Project Stack Recap
      makeTopic(
        'j06',
        16,
        'Project Stack Recap',
        'Node.js Event Loop & Express Middleware',
        'P1'
      ),
      makeTopic(
        'j06',
        17,
        'Project Stack Recap',
        'React/Next.js Essentials',
        'P1',
        'Hooks, SSR vs. CSR — for resume defense'
      ),
      makeTopic(
        'j06',
        18,
        'Project Stack Recap',
        'TypeScript Types & Interfaces Basics',
        'P1'
      ),
    ],
  },
  {
    id: 'j07',
    number: 7,
    title: 'System Design & AWS',
    shortTitle: 'System Design & AWS',
    description: 'Fresher HLD trade-offs, case studies & core AWS services',
    defaultPriority: 'P1',
    accentHint: '#60A5FA',
    topics: [
      // Core HLD Building Blocks
      makeTopic(
        'j07',
        1,
        'Core HLD Building Blocks',
        'Vertical vs. Horizontal Scaling',
        'P1'
      ),
      makeTopic(
        'j07',
        2,
        'Core HLD Building Blocks',
        'Load Balancing',
        'P1',
        'L4 vs. L7, Algorithms'
      ),
      makeTopic(
        'j07',
        3,
        'Core HLD Building Blocks',
        'Caching',
        'P1',
        'Redis, Write Policies, LRU/LFU'
      ),
      makeTopic('j07', 4, 'Core HLD Building Blocks', 'CDN', 'P1'),
      makeTopic(
        'j07',
        5,
        'Core HLD Building Blocks',
        'Database Replication & Read Replicas',
        'P1'
      ),
      makeTopic(
        'j07',
        6,
        'Core HLD Building Blocks',
        'Database Sharding & Partitioning',
        'P1'
      ),
      makeTopic(
        'j07',
        7,
        'Core HLD Building Blocks',
        'CAP Theorem & Consistency Models',
        'P1',
        'Strong vs. Eventual'
      ),
      makeTopic(
        'j07',
        8,
        'Core HLD Building Blocks',
        'Message Queues & Pub-Sub',
        'P1',
        'Kafka / RabbitMQ Basics'
      ),
      makeTopic(
        'j07',
        9,
        'Core HLD Building Blocks',
        'API Gateway & Monolith vs. Microservices',
        'P1'
      ),
      makeTopic(
        'j07',
        10,
        'Core HLD Building Blocks',
        'Retries, Timeouts & Health Checks',
        'P1',
        'Exponential Backoff'
      ),
      // HLD Case Studies
      makeTopic(
        'j07',
        11,
        'HLD Case Studies',
        'URL Shortener',
        'P1',
        '1-Page Diagram + Math'
      ),
      makeTopic('j07', 12, 'HLD Case Studies', 'Rate Limiter HLD', 'P1'),
      makeTopic(
        'j07',
        13,
        'HLD Case Studies',
        'Real-Time Chat & Notification Service',
        'P1',
        'PeerLearn / Socket.IO'
      ),
      // Core AWS Fresher Services
      makeTopic(
        'j07',
        14,
        'Core AWS Fresher Services',
        'Shared Responsibility, IAM & Least Privilege',
        'P1'
      ),
      makeTopic(
        'j07',
        15,
        'Core AWS Fresher Services',
        'EC2 & VPC Basics',
        'P1',
        'Security Groups, AMI'
      ),
      makeTopic(
        'j07',
        16,
        'Core AWS Fresher Services',
        'S3 & CloudFront',
        'P1',
        '+ Pre-Signed URLs'
      ),
      makeTopic(
        'j07',
        17,
        'Core AWS Fresher Services',
        'Lambda, RDS vs. DynamoDB, ElastiCache',
        'P1'
      ),
      makeTopic(
        'j07',
        18,
        'Core AWS Fresher Services',
        'SQS vs. SNS & CloudWatch / CloudTrail',
        'P1'
      ),
    ],
  },
  {
    id: 'j08',
    number: 8,
    title: 'Projects & Interviews',
    shortTitle: 'Projects & Interviews',
    description: 'Engineering workflow, AI dev skills, resume & mock loops',
    defaultPriority: 'P0',
    accentHint: '#F48FB1',
    topics: [
      // Engineering Workflow
      makeTopic(
        'j08',
        1,
        'Engineering Workflow',
        'Git Essentials',
        'P1',
        'Branch, Merge, Rebase, PR, Conflicts'
      ),
      makeTopic(
        'j08',
        2,
        'Engineering Workflow',
        'Docker Basics',
        'P1',
        'Dockerfile, docker-compose'
      ),
      makeTopic(
        'j08',
        3,
        'Engineering Workflow',
        'Unit & API Testing',
        'P1',
        'JUnit / Jest'
      ),
      makeTopic(
        'j08',
        4,
        'Engineering Workflow',
        'GitHub Actions CI Pipeline Basics',
        'P1'
      ),
      makeTopic(
        'j08',
        5,
        'Engineering Workflow',
        'SDLC (Agile/Scrum), Coupling & Cohesion',
        'P1'
      ),
      // 2027 AI Engineering
      makeTopic(
        'j08',
        6,
        '2027 AI Engineering',
        'LLM APIs',
        'P1',
        'Structured JSON, Streaming, Retries'
      ),
      makeTopic(
        'j08',
        7,
        '2027 AI Engineering',
        'RAG Overview',
        'P1',
        'Chunking, Embeddings, Vector DB'
      ),
      makeTopic(
        'j08',
        8,
        '2027 AI Engineering',
        'Reviewing & Debugging AI-Generated Code',
        'P1'
      ),
      makeTopic(
        'j08',
        9,
        '2027 AI Engineering',
        '20-Case LLM Evaluation Table',
        'P1'
      ),
      // Portfolio & Behavioral
      makeTopic(
        'j08',
        10,
        'Portfolio & Behavioral',
        'Upgrade PeerLearn / CollabMatch',
        'P0',
        'Tests, CI, Arch README, Live URL'
      ),
      makeTopic(
        'j08',
        11,
        'Portfolio & Behavioral',
        '1-Page ATS Resume',
        'P0',
        'Quantified Impact Bullets'
      ),
      makeTopic(
        'j08',
        12,
        'Portfolio & Behavioral',
        'Clean GitHub Pinned Repos & .env.example',
        'P0'
      ),
      makeTopic(
        'j08',
        13,
        'Portfolio & Behavioral',
        '8–10 STAR Behavioral Stories',
        'P0'
      ),
      makeTopic(
        'j08',
        14,
        'Portfolio & Behavioral',
        '90-Sec Intro & 6+ Timed Mock Interviews',
        'P0'
      ),
      makeTopic(
        'j08',
        15,
        'Portfolio & Behavioral',
        'Tiered Target Company List & Referral Outreach',
        'P0'
      ),
    ],
  },
];
