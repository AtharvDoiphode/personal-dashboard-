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
    id: 'm01',
    number: 1,
    title: 'Programming Language, Foundations & Complexity',
    shortTitle: 'Language & Basics',
    description:
      'Core language fluency, complexity analysis, maths, recursion, hashing theory, and fundamental sorting algorithms.',
    defaultPriority: 'P0',
    accentHint: '#60A5FA',
    topics: [
      // Language Mastery
      makeTopic('m01', 1, 'Language Mastery', 'Variables, Data Types & Conditionals', 'P0'),
      makeTopic('m01', 2, 'Language Mastery', 'Loops & Functions', 'P0'),
      makeTopic('m01', 3, 'Language Mastery', 'Pass-by-Value vs. Reference', 'P0'),
      makeTopic(
        'm01',
        4,
        'Language Mastery',
        'Built-in Collections',
        'P0',
        'collections / STL / Java Collections'
      ),
      makeTopic('m01', 5, 'Language Mastery', 'Exception Handling', 'P0'),
      makeTopic('m01', 6, 'Language Mastery', 'OOP Syntax in Primary Language', 'P0'),
      makeTopic('m01', 7, 'Language Mastery', 'Manual Debugging Without AI', 'P0'),
      // Foundations
      makeTopic(
        'm01',
        8,
        'Foundations',
        'Time & Space Complexity',
        'P0',
        'Big-O & Amortized'
      ),
      makeTopic(
        'm01',
        9,
        'Foundations',
        'Basic Maths',
        'P0',
        'GCD/HCF, Primes, Divisors, Palindrome'
      ),
      makeTopic('m01', 10, 'Foundations', 'Recursion Basics', 'P0'),
      makeTopic('m01', 11, 'Foundations', 'Hashing Theory & Collisions', 'P0'),
      makeTopic('m01', 12, 'Foundations', 'Selection, Bubble & Insertion Sort', 'P0'),
      makeTopic('m01', 13, 'Foundations', 'Merge Sort & Quick Sort', 'P0'),
    ],
  },
  {
    id: 'm02',
    number: 2,
    title: 'Data Structures & Algorithms (20 Core Patterns)',
    shortTitle: 'DSA Patterns',
    description:
      'High-yield interview patterns across arrays, search, recursion, trees, graphs, dynamic programming, greedy, and bit tricks.',
    defaultPriority: 'P0',
    accentHint: '#F48FB1',
    topics: [
      // Linear & Search
      makeTopic(
        'm02',
        1,
        'Linear & Search',
        'Arrays: Easy–Medium',
        'P0',
        "Kadane's, DNF, Prefix Sum, 2-Sum"
      ),
      makeTopic(
        'm02',
        2,
        'Linear & Search',
        'Arrays: Hard',
        'P0',
        '3/4-Sum, Intervals, Inversions, Matrix'
      ),
      makeTopic(
        'm02',
        3,
        'Linear & Search',
        'Strings',
        'P0',
        'Anagrams, Palindromes, Roman, Substrings'
      ),
      makeTopic(
        'm02',
        4,
        'Linear & Search',
        'String Matching Overview',
        'P2',
        'KMP, Rabin-Karp, Z-algo'
      ),
      makeTopic(
        'm02',
        5,
        'Linear & Search',
        'Hashing',
        'P0',
        'Frequency Maps, Sets, Longest Consecutive'
      ),
      makeTopic(
        'm02',
        6,
        'Linear & Search',
        'Two Pointers',
        'P0',
        'Partitioning, Fast/Slow'
      ),
      makeTopic(
        'm02',
        7,
        'Linear & Search',
        'Sliding Window',
        'P0',
        'Fixed & Variable, Min Window Substring'
      ),
      makeTopic(
        'm02',
        8,
        'Linear & Search',
        'Binary Search 1D & Rotated Sorted Arrays',
        'P0'
      ),
      makeTopic(
        'm02',
        9,
        'Linear & Search',
        'Binary Search on Answers & 2D BS',
        'P0',
        'Koko, Cows, Book Allocation'
      ),
      // Recursion & Linear Structures
      makeTopic(
        'm02',
        10,
        'Recursion & Linear Structures',
        'Recursion',
        'P0',
        'Pick/Not-Pick, Subsequences, Power Set, Combos'
      ),
      makeTopic(
        'm02',
        11,
        'Recursion & Linear Structures',
        'Backtracking',
        'P0',
        'Subsets, Permutations, N-Queens, Sudoku, Word Search'
      ),
      makeTopic(
        'm02',
        12,
        'Recursion & Linear Structures',
        'Linked Lists',
        'P0',
        'Singly, Doubly, Reversal, Cycle, Merge, K-Groups'
      ),
      makeTopic(
        'm02',
        13,
        'Recursion & Linear Structures',
        'Stacks & Queues',
        'P0',
        'Impl, Pre/In/Post-fix Conversions'
      ),
      makeTopic(
        'm02',
        14,
        'Recursion & Linear Structures',
        'Monotonic Stack/Queue',
        'P0',
        'NGE, Histogram, Sliding Window Max'
      ),
      makeTopic(
        'm02',
        15,
        'Recursion & Linear Structures',
        'Heaps / Priority Queues',
        'P0',
        'Top-K, Merge K Lists, Median Stream'
      ),
      // Trees & Tries
      makeTopic(
        'm02',
        16,
        'Trees & Tries',
        'Binary Trees Part 1',
        'P0',
        'DFS/BFS, Views, Height, Diameter'
      ),
      makeTopic(
        'm02',
        17,
        'Trees & Tries',
        'Binary Trees Part 2',
        'P0',
        'LCA, Max Path Sum, Serialize, Burn Tree'
      ),
      makeTopic(
        'm02',
        18,
        'Trees & Tries',
        'Binary Search Trees',
        'P0',
        'Validate, CRUD, Kth Smallest, Iterator, Recover'
      ),
      makeTopic(
        'm02',
        19,
        'Trees & Tries',
        'Tries',
        'P1',
        'Insert/Search/StartsWith, Trie II, Max XOR'
      ),
      // Graphs
      makeTopic(
        'm02',
        20,
        'Graphs',
        'Graphs: BFS & DFS',
        'P0',
        'Components, Flood Fill, Cycle, Bipartite'
      ),
      makeTopic(
        'm02',
        21,
        'Graphs',
        'Topological Sort',
        'P0',
        "DFS, Kahn's BFS, Course Schedule, Alien Dict"
      ),
      makeTopic(
        'm02',
        22,
        'Graphs',
        "Dijkstra's Shortest Path",
        'P0',
        '+ 0-1 BFS'
      ),
      makeTopic(
        'm02',
        23,
        'Graphs',
        'Bellman-Ford & Floyd-Warshall Overview',
        'P1'
      ),
      makeTopic(
        'm02',
        24,
        'Graphs',
        'Union-Find / Disjoint Set',
        'P0',
        "Rank/Size, Kruskal's MST, Prim's"
      ),
      // DP, Greedy & Bits
      makeTopic(
        'm02',
        25,
        'DP, Greedy & Bits',
        'DP 1D',
        'P0',
        'Climbing Stairs, House Robber, Frog Jump'
      ),
      makeTopic(
        'm02',
        26,
        'DP, Greedy & Bits',
        'DP 2D Grids',
        'P0',
        'Paths, Min Sum, Cherry Pickup'
      ),
      makeTopic(
        'm02',
        27,
        'DP, Greedy & Bits',
        'DP Subsequences',
        'P0',
        'Knapsack, Coin Change, Target Sum'
      ),
      makeTopic(
        'm02',
        28,
        'DP, Greedy & Bits',
        'DP Strings',
        'P0',
        'LCS, Edit Distance, Palindromes'
      ),
      makeTopic(
        'm02',
        29,
        'DP, Greedy & Bits',
        'DP Stocks, LIS & Partition/MCM Overview',
        'P1'
      ),
      makeTopic(
        'm02',
        30,
        'DP, Greedy & Bits',
        'Greedy Algorithms',
        'P0',
        'Intervals, N Meetings, Jump Game, Candy'
      ),
      makeTopic(
        'm02',
        31,
        'DP, Greedy & Bits',
        'Bit Manipulation',
        'P0',
        'AND/OR/XOR Tricks, Single Number, Power Set'
      ),
    ],
  },
  {
    id: 'm03',
    number: 3,
    title: 'Core CS Fundamentals (OOP, OS, SE)',
    shortTitle: 'Core CS',
    description:
      'Essential object-oriented programming, operating system internals, and software engineering fundamentals asked in interviews.',
    defaultPriority: 'P0',
    accentHint: '#A78BFA',
    topics: [
      // OOP
      makeTopic(
        'm03',
        1,
        'OOP',
        '4 Pillars',
        'P0',
        'Encapsulation, Abstraction, Inheritance, Polymorphism'
      ),
      makeTopic('m03', 2, 'OOP', 'Compile-Time vs. Run-Time Polymorphism', 'P0'),
      makeTopic('m03', 3, 'OOP', 'Abstract Class vs. Interface', 'P0'),
      makeTopic('m03', 4, 'OOP', 'Composition vs. Inheritance', 'P0'),
      makeTopic('m03', 5, 'OOP', 'Constructors, Destructors & Exception Handling', 'P0'),
      // Operating Systems
      makeTopic('m03', 6, 'Operating Systems', 'Processes vs. Threads', 'P0'),
      makeTopic('m03', 7, 'Operating Systems', 'PCB & Context Switching', 'P0'),
      makeTopic(
        'm03',
        8,
        'Operating Systems',
        'CPU Scheduling',
        'P0',
        'FCFS, SJF, Round Robin, Priority'
      ),
      makeTopic(
        'm03',
        9,
        'Operating Systems',
        'Synchronization',
        'P0',
        'Critical Section, Mutex, Semaphores, Producer-Consumer'
      ),
      makeTopic(
        'm03',
        10,
        'Operating Systems',
        'Deadlocks',
        'P0',
        '4 Coffman Conditions, Prevention & Avoidance'
      ),
      makeTopic(
        'm03',
        11,
        'Operating Systems',
        'Memory Management',
        'P0',
        'Paging, Segmentation, Virtual Memory'
      ),
      makeTopic(
        'm03',
        12,
        'Operating Systems',
        'Page Faults, Thrashing & LRU Page Replacement',
        'P0'
      ),
      // Software Engineering
      makeTopic(
        'm03',
        13,
        'Software Engineering',
        'SDLC Models',
        'P1',
        'Waterfall, Agile/Scrum'
      ),
      makeTopic('m03', 14, 'Software Engineering', 'Coupling & Cohesion', 'P1'),
      makeTopic(
        'm03',
        15,
        'Software Engineering',
        'Unit vs. Integration vs. E2E Testing',
        'P1'
      ),
    ],
  },
  {
    id: 'm04',
    number: 4,
    title: 'Databases & SQL (20 Commands + Theory)',
    shortTitle: 'DB & SQL',
    description:
      'All 20 must-know SQL commands, classic interview queries, relational theory, indexing, ACID, and NoSQL comparison.',
    defaultPriority: 'P0',
    accentHint: '#34D399',
    topics: [
      // SQL Commands (20)
      makeTopic('m04', 1, 'SQL Commands', 'SELECT', 'P0'),
      makeTopic('m04', 2, 'SQL Commands', 'WHERE', 'P0'),
      makeTopic('m04', 3, 'SQL Commands', 'ORDER BY', 'P0'),
      makeTopic('m04', 4, 'SQL Commands', 'GROUP BY', 'P0'),
      makeTopic('m04', 5, 'SQL Commands', 'HAVING', 'P0'),
      makeTopic('m04', 6, 'SQL Commands', 'DISTINCT', 'P0'),
      makeTopic('m04', 7, 'SQL Commands', 'LIMIT / OFFSET', 'P0'),
      makeTopic('m04', 8, 'SQL Commands', 'INNER JOIN', 'P0'),
      makeTopic('m04', 9, 'SQL Commands', 'LEFT JOIN', 'P0', '+ RIGHT/FULL/SELF'),
      makeTopic('m04', 10, 'SQL Commands', 'COUNT / SUM / AVG', 'P0', '+ MIN/MAX'),
      makeTopic('m04', 11, 'SQL Commands', 'CASE WHEN', 'P0'),
      makeTopic('m04', 12, 'SQL Commands', 'WITH (CTE)', 'P0'),
      makeTopic(
        'm04',
        13,
        'SQL Commands',
        'ROW_NUMBER() OVER',
        'P0',
        '+ RANK/DENSE_RANK'
      ),
      makeTopic('m04', 14, 'SQL Commands', 'INSERT INTO', 'P0'),
      makeTopic('m04', 15, 'SQL Commands', 'UPDATE', 'P0'),
      makeTopic('m04', 16, 'SQL Commands', 'DELETE', 'P0'),
      makeTopic('m04', 17, 'SQL Commands', 'CREATE TABLE', 'P0'),
      makeTopic('m04', 18, 'SQL Commands', 'ALTER TABLE', 'P0'),
      makeTopic('m04', 19, 'SQL Commands', 'CREATE INDEX', 'P0'),
      makeTopic('m04', 20, 'SQL Commands', 'DROP TABLE', 'P0'),
      // Classic SQL Queries
      makeTopic('m04', 21, 'Classic SQL Queries', 'Second / Nth Highest Salary', 'P0'),
      makeTopic('m04', 22, 'Classic SQL Queries', 'Finding & Removing Duplicates', 'P0'),
      makeTopic(
        'm04',
        23,
        'Classic SQL Queries',
        'Running Totals',
        'P0',
        'Window Functions'
      ),
      makeTopic(
        'm04',
        24,
        'Classic SQL Queries',
        'Employees Earning More Than Managers',
        'P0'
      ),
      // Database Theory & Engines
      makeTopic('m04', 25, 'Database Theory & Engines', 'SQL Fundamentals', 'P0'),
      makeTopic('m04', 26, 'Database Theory & Engines', 'PostgreSQL', 'P1'),
      makeTopic('m04', 27, 'Database Theory & Engines', 'MySQL', 'P1'),
      makeTopic(
        'm04',
        28,
        'Database Theory & Engines',
        'MongoDB',
        'P0',
        'Document Model & Aggregation Pipeline'
      ),
      makeTopic('m04', 29, 'Database Theory & Engines', 'CRUD Operations', 'P0'),
      makeTopic(
        'm04',
        30,
        'Database Theory & Engines',
        'Database Schema & ER Modeling',
        'P0'
      ),
      makeTopic(
        'm04',
        31,
        'Database Theory & Engines',
        'Relationships',
        'P0',
        '1:1, 1:N, M:N'
      ),
      makeTopic(
        'm04',
        32,
        'Database Theory & Engines',
        'Keys',
        'P0',
        'Primary, Foreign, Candidate, Super'
      ),
      makeTopic('m04', 33, 'Database Theory & Engines', 'Joins Deep Dive', 'P0'),
      makeTopic(
        'm04',
        34,
        'Database Theory & Engines',
        'Indexes',
        'P0',
        'B/B+ Trees, Clustered vs. Non-Clustered'
      ),
      makeTopic(
        'm04',
        35,
        'Database Theory & Engines',
        'Database Normalization',
        'P0',
        '1NF, 2NF, 3NF, BCNF'
      ),
      makeTopic('m04', 36, 'Database Theory & Engines', 'ACID Properties', 'P0'),
      makeTopic(
        'm04',
        37,
        'Database Theory & Engines',
        'Transactions, Concurrency, Locking & Serializability',
        'P0'
      ),
      makeTopic(
        'm04',
        38,
        'Database Theory & Engines',
        'DB Optimization',
        'P0',
        'EXPLAIN, Query Plans, N+1 Problem'
      ),
    ],
  },
  {
    id: 'm05',
    number: 5,
    title: 'Computer Networks (20 Concepts)',
    shortTitle: 'Networks',
    description:
      'Layered networking models, addressing, transport protocols, TLS, routing, proxies, and performance fundamentals.',
    defaultPriority: 'P1',
    accentHint: '#60A5FA',
    topics: [
      // Foundations & Addressing
      makeTopic('m05', 1, 'Foundations & Addressing', 'OSI Model (7 Layers)', 'P0'),
      makeTopic('m05', 2, 'Foundations & Addressing', 'TCP/IP Model (4 Layers)', 'P0'),
      makeTopic(
        'm05',
        3,
        'Foundations & Addressing',
        'IP Addressing (IPv4 vs. IPv6)',
        'P1'
      ),
      makeTopic('m05', 4, 'Foundations & Addressing', 'Subnetting & CIDR', 'P1'),
      makeTopic('m05', 5, 'Foundations & Addressing', 'MAC Address & ARP', 'P1'),
      makeTopic('m05', 6, 'Foundations & Addressing', 'DNS', 'P0'),
      makeTopic('m05', 7, 'Foundations & Addressing', 'DHCP', 'P1'),
      // Transport & Connections
      makeTopic('m05', 8, 'Transport & Connections', 'TCP vs. UDP', 'P0'),
      makeTopic(
        'm05',
        9,
        'Transport & Connections',
        '3-Way Handshake & 4-Way Teardown',
        'P0'
      ),
      makeTopic(
        'm05',
        10,
        'Transport & Connections',
        'Congestion & Flow Control Basics',
        'P1'
      ),
      makeTopic('m05', 11, 'Transport & Connections', 'Ports & Sockets', 'P1'),
      // Web, Routing & Edge
      makeTopic('m05', 12, 'Web, Routing & Edge', 'HTTP & HTTPS', 'P0'),
      makeTopic('m05', 13, 'Web, Routing & Edge', 'TLS / SSL Handshake Overview', 'P1'),
      makeTopic('m05', 14, 'Web, Routing & Edge', 'NAT', 'P1'),
      makeTopic('m05', 15, 'Web, Routing & Edge', 'Routing', 'P1'),
      makeTopic('m05', 16, 'Web, Routing & Edge', 'Switches vs. Routers', 'P1'),
      makeTopic('m05', 17, 'Web, Routing & Edge', 'Firewalls', 'P1'),
      makeTopic('m05', 18, 'Web, Routing & Edge', 'Proxies & VPN', 'P1'),
      makeTopic('m05', 19, 'Web, Routing & Edge', 'Load Balancers', 'P1'),
      makeTopic('m05', 20, 'Web, Routing & Edge', 'Latency', 'P1'),
      makeTopic('m05', 21, 'Web, Routing & Edge', 'Bandwidth & Throughput', 'P1'),
    ],
  },
  {
    id: 'm06',
    number: 6,
    title: 'Linux & Developer CLI (20 Concepts)',
    shortTitle: 'Linux & CLI',
    description:
      'Everyday Linux filesystem navigation, permissions, text search, streams, processes, scripting, SSH, and systemd.',
    defaultPriority: 'P1',
    accentHint: '#FBBF24',
    topics: [
      // Navigation & File Ops
      makeTopic(
        'm06',
        1,
        'Navigation & File Ops',
        'File System Hierarchy',
        'P1',
        '/etc, /var, /home, /bin'
      ),
      makeTopic('m06', 2, 'Navigation & File Ops', 'ls · cd · pwd', 'P1'),
      makeTopic('m06', 3, 'Navigation & File Ops', 'cp · mv · rm', 'P1'),
      makeTopic('m06', 4, 'Navigation & File Ops', 'mkdir · touch', 'P1'),
      makeTopic('m06', 5, 'Navigation & File Ops', 'cat · less · head · tail', 'P1'),
      // Access, Search & Streams
      makeTopic('m06', 6, 'Access, Search & Streams', 'Permissions (chmod)', 'P1'),
      makeTopic('m06', 7, 'Access, Search & Streams', 'Ownership (chown)', 'P1'),
      makeTopic('m06', 8, 'Access, Search & Streams', 'Users & Groups', 'P1'),
      makeTopic('m06', 9, 'Access, Search & Streams', 'grep', 'P1'),
      makeTopic('m06', 10, 'Access, Search & Streams', 'find', 'P1'),
      makeTopic(
        'm06',
        11,
        'Access, Search & Streams',
        'Pipes & Redirection',
        'P1',
        '|, >, >>, 2>&1'
      ),
      // Processes, Automation & Networking
      makeTopic(
        'm06',
        12,
        'Processes, Automation & Networking',
        'Processes (ps · top / htop)',
        'P1'
      ),
      makeTopic(
        'm06',
        13,
        'Processes, Automation & Networking',
        'kill & Signals',
        'P1',
        'SIGTERM vs. SIGKILL'
      ),
      makeTopic(
        'm06',
        14,
        'Processes, Automation & Networking',
        'Package Managers (apt)',
        'P1'
      ),
      makeTopic(
        'm06',
        15,
        'Processes, Automation & Networking',
        'Environment Variables',
        'P1'
      ),
      makeTopic(
        'm06',
        16,
        'Processes, Automation & Networking',
        'Bash Scripting Basics',
        'P1'
      ),
      makeTopic('m06', 17, 'Processes, Automation & Networking', 'cron Jobs', 'P1'),
      makeTopic('m06', 18, 'Processes, Automation & Networking', 'SSH', 'P1'),
      makeTopic(
        'm06',
        19,
        'Processes, Automation & Networking',
        'curl · ping · netstat / ss',
        'P1'
      ),
      makeTopic(
        'm06',
        20,
        'Processes, Automation & Networking',
        'systemd & Services',
        'P1'
      ),
    ],
  },
  {
    id: 'm07',
    number: 7,
    title: 'Frontend Engineering (HTML, CSS, JS, TS, React, Next.js)',
    shortTitle: 'Frontend',
    description:
      'Complete modern frontend stack from semantic HTML and CSS layouts through JS internals, TypeScript, React, Next.js, and UI machine coding.',
    defaultPriority: 'P1',
    accentHint: '#A78BFA',
    topics: [
      // HTML (10)
      makeTopic('m07', 1, 'HTML', 'HTML Tags', 'P1'),
      makeTopic('m07', 2, 'HTML', 'Headings & Paragraphs', 'P1'),
      makeTopic('m07', 3, 'HTML', 'Lists & Tables', 'P1'),
      makeTopic('m07', 4, 'HTML', 'Forms & Input Fields', 'P1'),
      makeTopic('m07', 5, 'HTML', 'Semantic HTML', 'P1'),
      makeTopic('m07', 6, 'HTML', 'Links & Images', 'P1'),
      makeTopic('m07', 7, 'HTML', 'Audio & Video', 'P1'),
      makeTopic('m07', 8, 'HTML', 'HTML Attributes', 'P1'),
      makeTopic(
        'm07',
        9,
        'HTML',
        'HTML5 APIs',
        'P1',
        'LocalStorage, Geolocation, Canvas'
      ),
      makeTopic('m07', 10, 'HTML', 'SEO Basics', 'P1'),
      // CSS & Tailwind (13)
      makeTopic('m07', 11, 'CSS & Tailwind', 'CSS Selectors', 'P1'),
      makeTopic('m07', 12, 'CSS & Tailwind', 'Colors & Typography', 'P1'),
      makeTopic('m07', 13, 'CSS & Tailwind', 'Box Model', 'P1'),
      makeTopic('m07', 14, 'CSS & Tailwind', 'Margin & Padding', 'P1'),
      makeTopic('m07', 15, 'CSS & Tailwind', 'Display Properties', 'P1'),
      makeTopic(
        'm07',
        16,
        'CSS & Tailwind',
        'Positioning',
        'P1',
        'static/relative/absolute/fixed/sticky'
      ),
      makeTopic('m07', 17, 'CSS & Tailwind', 'Flexbox', 'P1'),
      makeTopic('m07', 18, 'CSS & Tailwind', 'CSS Grid', 'P1'),
      makeTopic('m07', 19, 'CSS & Tailwind', 'Media Queries', 'P1'),
      makeTopic('m07', 20, 'CSS & Tailwind', 'Responsive Design', 'P1'),
      makeTopic('m07', 21, 'CSS & Tailwind', 'CSS Animations', 'P1'),
      makeTopic('m07', 22, 'CSS & Tailwind', 'Transitions', 'P1'),
      makeTopic('m07', 23, 'CSS & Tailwind', 'Tailwind CSS Utility Workflows', 'P1'),
      // JavaScript & TS (14)
      makeTopic(
        'm07',
        24,
        'JavaScript & TS',
        'Variables & Data Types',
        'P0',
        'var/let/const, Hoisting, TDZ'
      ),
      makeTopic('m07', 25, 'JavaScript & TS', 'Operators', 'P1', '== vs. ==='),
      makeTopic(
        'm07',
        26,
        'JavaScript & TS',
        'Functions',
        'P0',
        'Closures, this, call/apply/bind'
      ),
      makeTopic(
        'm07',
        27,
        'JavaScript & TS',
        'Arrays & Objects',
        'P1',
        'map/filter/reduce, Destructuring, Spread'
      ),
      makeTopic('m07', 28, 'JavaScript & TS', 'Loops & Conditions', 'P1'),
      makeTopic('m07', 29, 'JavaScript & TS', 'DOM Manipulation', 'P1'),
      makeTopic(
        'm07',
        30,
        'JavaScript & TS',
        'Event Handling',
        'P1',
        'Bubbling, Capturing, Delegation'
      ),
      makeTopic('m07', 31, 'JavaScript & TS', 'ES6 Features', 'P1'),
      makeTopic('m07', 32, 'JavaScript & TS', 'Arrow Functions', 'P1'),
      makeTopic(
        'm07',
        33,
        'JavaScript & TS',
        'Event Loop',
        'P0',
        'Microtasks vs. Macrotasks'
      ),
      makeTopic('m07', 34, 'JavaScript & TS', 'Promises', 'P0'),
      makeTopic('m07', 35, 'JavaScript & TS', 'Async/Await', 'P0'),
      makeTopic('m07', 36, 'JavaScript & TS', 'Fetch API', 'P1'),
      makeTopic(
        'm07',
        37,
        'JavaScript & TS',
        'TypeScript Basics',
        'P1',
        'Types, Interfaces, Generics, Narrowing'
      ),
      // React & Next.js (13)
      makeTopic('m07', 38, 'React & Next.js', 'Components', 'P1'),
      makeTopic('m07', 39, 'React & Next.js', 'JSX', 'P1'),
      makeTopic('m07', 40, 'React & Next.js', 'Props & State', 'P1'),
      makeTopic('m07', 41, 'React & Next.js', 'Event Handling', 'P1'),
      makeTopic('m07', 42, 'React & Next.js', 'Conditional Rendering', 'P1'),
      makeTopic('m07', 43, 'React & Next.js', 'React Hooks', 'P1'),
      makeTopic(
        'm07',
        44,
        'React & Next.js',
        'useState & useEffect',
        'P1',
        '+ useMemo/useCallback/useRef'
      ),
      makeTopic('m07', 45, 'React & Next.js', 'Context API', 'P1'),
      makeTopic('m07', 46, 'React & Next.js', 'React Router', 'P1'),
      makeTopic('m07', 47, 'React & Next.js', 'API Integration', 'P1'),
      makeTopic('m07', 48, 'React & Next.js', 'Custom Hooks', 'P1'),
      makeTopic(
        'm07',
        49,
        'React & Next.js',
        'State Management',
        'P1',
        'Zustand / Redux Overview'
      ),
      makeTopic(
        'm07',
        50,
        'React & Next.js',
        'Next.js',
        'P1',
        'App Router, SSR/SSG/CSR, Server vs. Client Components, API Routes'
      ),
      // UI Machine Coding (6)
      makeTopic('m07', 51, 'UI Machine Coding', 'Todo CRUD with Filters', 'P1'),
      makeTopic('m07', 52, 'UI Machine Coding', 'Tabs & Accordion', 'P1'),
      makeTopic('m07', 53, 'UI Machine Coding', 'Modal / Dialog', 'P1'),
      makeTopic('m07', 54, 'UI Machine Coding', 'Star Rating', 'P1'),
      makeTopic('m07', 55, 'UI Machine Coding', 'Debounced Search Autocomplete', 'P1'),
      makeTopic(
        'm07',
        56,
        'UI Machine Coding',
        'Carousel & Infinite Scroll / Pagination',
        'P1'
      ),
    ],
  },
  {
    id: 'm08',
    number: 8,
    title: 'Backend, APIs (20) & Web Security (12)',
    shortTitle: 'Backend & Sec',
    description:
      'Server runtimes, RESTful API design, authentication flows, JWTs, idempotency, and OWASP web security defenses.',
    defaultPriority: 'P0',
    accentHint: '#FF6B2C',
    topics: [
      // Backend Frameworks (13)
      makeTopic(
        'm08',
        1,
        'Backend Frameworks',
        'Node.js',
        'P0',
        'Event Loop, Non-Blocking I/O, Streams'
      ),
      makeTopic('m08', 2, 'Backend Frameworks', 'Express.js', 'P0'),
      makeTopic(
        'm08',
        3,
        'Backend Frameworks',
        'FastAPI',
        'P1',
        'Python, Pydantic, Async Routes'
      ),
      makeTopic('m08', 4, 'Backend Frameworks', 'REST APIs', 'P0'),
      makeTopic('m08', 5, 'Backend Frameworks', 'HTTP Methods', 'P0'),
      makeTopic('m08', 6, 'Backend Frameworks', 'Middleware', 'P0'),
      makeTopic('m08', 7, 'Backend Frameworks', 'Routing', 'P1'),
      makeTopic('m08', 8, 'Backend Frameworks', 'Request & Response', 'P1'),
      makeTopic('m08', 9, 'Backend Frameworks', 'Authentication', 'P0'),
      makeTopic('m08', 10, 'Backend Frameworks', 'Authorization', 'P0'),
      makeTopic('m08', 11, 'Backend Frameworks', 'JWT', 'P0'),
      makeTopic('m08', 12, 'Backend Frameworks', 'Error Handling', 'P0'),
      makeTopic('m08', 13, 'Backend Frameworks', 'MVC Architecture', 'P1'),
      // APIs (20)
      makeTopic('m08', 14, 'APIs', 'What is an API', 'P0'),
      makeTopic('m08', 15, 'APIs', 'REST', 'P0'),
      makeTopic(
        'm08',
        16,
        'APIs',
        'HTTP Methods',
        'P0',
        'GET/POST/PUT/PATCH/DELETE'
      ),
      makeTopic('m08', 17, 'APIs', 'Status Codes', 'P0', '2xx/3xx/4xx/5xx'),
      makeTopic('m08', 18, 'APIs', 'Request & Response', 'P0'),
      makeTopic('m08', 19, 'APIs', 'Headers', 'P1'),
      makeTopic('m08', 20, 'APIs', 'JSON', 'P0'),
      makeTopic('m08', 21, 'APIs', 'Endpoints & Resources', 'P1'),
      makeTopic('m08', 22, 'APIs', 'Query & Path Params', 'P0'),
      makeTopic('m08', 23, 'APIs', 'API Keys', 'P1'),
      makeTopic('m08', 24, 'APIs', 'OAuth 2.0 & JWT', 'P0'),
      makeTopic('m08', 25, 'APIs', 'Rate Limiting', 'P1'),
      makeTopic('m08', 26, 'APIs', 'Pagination', 'P1', 'Offset vs. Cursor'),
      makeTopic('m08', 27, 'APIs', 'Versioning', 'P1'),
      makeTopic('m08', 28, 'APIs', 'Idempotency', 'P0'),
      makeTopic('m08', 29, 'APIs', 'CORS', 'P1'),
      makeTopic('m08', 30, 'APIs', 'GraphQL', 'P2'),
      makeTopic('m08', 31, 'APIs', 'gRPC', 'P2'),
      makeTopic('m08', 32, 'APIs', 'Webhooks', 'P1'),
      makeTopic('m08', 33, 'APIs', 'OpenAPI Docs (Swagger)', 'P1'),
      // Web Security (13)
      makeTopic('m08', 34, 'Web Security', 'Authentication', 'P0'),
      makeTopic('m08', 35, 'Web Security', 'Authorization (RBAC)', 'P0'),
      makeTopic(
        'm08',
        36,
        'Web Security',
        'JWT',
        'P0',
        'Structure, Refresh Tokens, Storage'
      ),
      makeTopic('m08', 37, 'Web Security', 'OAuth 2.0 Flow', 'P1'),
      makeTopic(
        'm08',
        38,
        'Web Security',
        'Password Hashing',
        'P0',
        'bcrypt/Argon2 + Salt'
      ),
      makeTopic(
        'm08',
        39,
        'Web Security',
        'Input Validation & Sanitization',
        'P0'
      ),
      makeTopic('m08', 40, 'Web Security', 'CORS Security', 'P1'),
      makeTopic('m08', 41, 'Web Security', 'HTTPS', 'P0'),
      makeTopic(
        'm08',
        42,
        'Web Security',
        'SQL Injection Prevention',
        'P0',
        'Parameterized Queries'
      ),
      makeTopic('m08', 43, 'Web Security', 'XSS Prevention', 'P0'),
      makeTopic('m08', 44, 'Web Security', 'CSRF Protection', 'P1'),
      makeTopic('m08', 45, 'Web Security', 'Rate Limiting Protection', 'P1'),
      makeTopic('m08', 46, 'Web Security', 'OWASP Top 10 Overview', 'P1'),
    ],
  },
  {
    id: 'm09',
    number: 9,
    title: 'Low-Level Design (LLD) & Machine Coding',
    shortTitle: 'LLD & Coding',
    description:
      'Clean architecture principles, classic GoF design patterns, and runnable timed machine coding builds.',
    defaultPriority: 'P0',
    accentHint: '#FBBF24',
    topics: [
      // Principles (4)
      makeTopic('m09', 1, 'Principles', 'Clean Code, DRY, KISS & YAGNI', 'P0'),
      makeTopic(
        'm09',
        2,
        'Principles',
        'SOLID Principles',
        'P0',
        'SRP, OCP, LSP, ISP, DIP'
      ),
      makeTopic(
        'm09',
        3,
        'Principles',
        'Models / Services / Repositories Layering',
        'P0'
      ),
      makeTopic('m09', 4, 'Principles', 'Basic UML & Class Diagrams', 'P0'),
      // Design Patterns (7)
      makeTopic('m09', 5, 'Design Patterns', 'Strategy Pattern', 'P0'),
      makeTopic('m09', 6, 'Design Patterns', 'Factory / Abstract Factory', 'P0'),
      makeTopic('m09', 7, 'Design Patterns', 'Observer Pattern', 'P0'),
      makeTopic('m09', 8, 'Design Patterns', 'State Pattern', 'P0'),
      makeTopic(
        'm09',
        9,
        'Design Patterns',
        'Singleton Pattern',
        'P0',
        'Thread-Safe'
      ),
      makeTopic('m09', 10, 'Design Patterns', 'Command Pattern', 'P0'),
      makeTopic('m09', 11, 'Design Patterns', 'Decorator Pattern', 'P0'),
      // Runnable Machine Coding Builds (6)
      makeTopic(
        'm09',
        12,
        'Runnable Machine Coding Builds',
        'Build #1 — Parking Lot',
        'P0',
        'Allocation Strategy, Ticketing, Pricing'
      ),
      makeTopic(
        'm09',
        13,
        'Runnable Machine Coding Builds',
        'Build #2 — Splitwise',
        'P0',
        'Equal/Exact/Percent + Simplify Debts'
      ),
      makeTopic(
        'm09',
        14,
        'Runnable Machine Coding Builds',
        'Build #3a — Rate Limiter',
        'P0',
        'Token Bucket / Sliding Window'
      ),
      makeTopic(
        'm09',
        15,
        'Runnable Machine Coding Builds',
        'Build #3b — LRU Cache / In-Memory TTL KV Store',
        'P0'
      ),
      makeTopic(
        'm09',
        16,
        'Runnable Machine Coding Builds',
        'Build #4 — BookMyShow',
        'P0',
        'Concurrent Seat Locking'
      ),
      makeTopic(
        'm09',
        17,
        'Runnable Machine Coding Builds',
        'Bonus — Elevator System / Snake & Ladder',
        'P1'
      ),
    ],
  },
  {
    id: 'm10',
    number: 10,
    title: 'System Design (20) & Microservices (20)',
    shortTitle: 'System Design',
    description:
      'Distributed systems building blocks, microservices trade-offs, messaging, resilience, and fresher HLD case studies.',
    defaultPriority: 'P1',
    accentHint: '#60A5FA',
    topics: [
      // System Design Core (20)
      makeTopic(
        'm10',
        1,
        'System Design Core',
        'Vertical vs. Horizontal Scaling',
        'P1'
      ),
      makeTopic(
        'm10',
        2,
        'System Design Core',
        'Load Balancing',
        'P1',
        'L4 vs. L7, Algorithms'
      ),
      makeTopic(
        'm10',
        3,
        'System Design Core',
        'Caching',
        'P1',
        'Redis, Write Policies, LRU/LFU'
      ),
      makeTopic('m10', 4, 'System Design Core', 'CDN', 'P1'),
      makeTopic('m10', 5, 'System Design Core', 'Database Sharding', 'P1'),
      makeTopic(
        'm10',
        6,
        'System Design Core',
        'Replication',
        'P1',
        'Leader-Follower, Read Replicas'
      ),
      makeTopic('m10', 7, 'System Design Core', 'CAP Theorem', 'P1'),
      makeTopic(
        'm10',
        8,
        'System Design Core',
        'Consistency Models',
        'P1',
        'Strong vs. Eventual'
      ),
      makeTopic('m10', 9, 'System Design Core', 'Consistent Hashing', 'P2'),
      makeTopic(
        'm10',
        10,
        'System Design Core',
        'Message Queues',
        'P1',
        'Async Jobs, Pub-Sub'
      ),
      makeTopic('m10', 11, 'System Design Core', 'Rate Limiting', 'P1'),
      makeTopic('m10', 12, 'System Design Core', 'API Gateway', 'P1'),
      makeTopic('m10', 13, 'System Design Core', 'Monolith vs. Microservices', 'P1'),
      makeTopic('m10', 14, 'System Design Core', 'SQL vs. NoSQL', 'P0'),
      makeTopic('m10', 15, 'System Design Core', 'Indexing', 'P0'),
      makeTopic('m10', 16, 'System Design Core', 'Forward & Reverse Proxy', 'P1'),
      makeTopic('m10', 17, 'System Design Core', 'Heartbeats & Health Checks', 'P1'),
      makeTopic('m10', 18, 'System Design Core', 'Idempotency', 'P1'),
      makeTopic('m10', 19, 'System Design Core', 'Bloom Filters', 'P2'),
      makeTopic(
        'm10',
        20,
        'System Design Core',
        'Distributed Transactions',
        'P2',
        '2PC Overview'
      ),
      // Microservices (20)
      makeTopic('m10', 21, 'Microservices', 'Monolith vs. Microservices', 'P1'),
      makeTopic('m10', 22, 'Microservices', 'Service Boundaries (DDD)', 'P2'),
      makeTopic('m10', 23, 'Microservices', 'API Gateway', 'P1'),
      makeTopic('m10', 24, 'Microservices', 'Service Discovery', 'P2'),
      makeTopic('m10', 25, 'Microservices', 'Sync vs. Async Communication', 'P1'),
      makeTopic('m10', 26, 'Microservices', 'REST vs. gRPC', 'P2'),
      makeTopic('m10', 27, 'Microservices', 'Kafka & RabbitMQ', 'P1'),
      makeTopic('m10', 28, 'Microservices', 'Event-Driven Architecture', 'P1'),
      makeTopic('m10', 29, 'Microservices', 'Database per Service', 'P1'),
      makeTopic('m10', 30, 'Microservices', 'Saga Pattern', 'P2'),
      makeTopic('m10', 31, 'Microservices', 'CQRS', 'P2'),
      makeTopic('m10', 32, 'Microservices', 'Event Sourcing', 'P2'),
      makeTopic('m10', 33, 'Microservices', 'Circuit Breaker', 'P2'),
      makeTopic(
        'm10',
        34,
        'Microservices',
        'Retries & Timeouts',
        'P1',
        'Exponential Backoff + Jitter'
      ),
      makeTopic('m10', 35, 'Microservices', 'Load Balancing', 'P1'),
      makeTopic('m10', 36, 'Microservices', 'Docker', 'P1'),
      makeTopic('m10', 37, 'Microservices', 'Kubernetes', 'P2'),
      makeTopic('m10', 38, 'Microservices', 'Service Mesh', 'P2'),
      makeTopic('m10', 39, 'Microservices', 'Distributed Tracing', 'P2'),
      makeTopic('m10', 40, 'Microservices', 'Logging & Monitoring', 'P1'),
      // HLD Fresher Case Studies (4)
      makeTopic(
        'm10',
        41,
        'HLD Fresher Case Studies',
        'URL Shortener',
        'P1',
        '1-Page Diagram + Capacity Math'
      ),
      makeTopic('m10', 42, 'HLD Fresher Case Studies', 'Rate Limiter HLD', 'P1'),
      makeTopic(
        'm10',
        43,
        'HLD Fresher Case Studies',
        'Notification Service HLD',
        'P1'
      ),
      makeTopic(
        'm10',
        44,
        'HLD Fresher Case Studies',
        'Real-Time Chat HLD',
        'P1',
        'PeerLearn / Socket.IO Mapping'
      ),
    ],
  },
  {
    id: 'm11',
    number: 11,
    title: 'DevOps, Cloud (AWS), Tooling & Deployment',
    shortTitle: 'DevOps & AWS',
    description:
      'Modern developer tooling, CI/CD, containerization, deployment platforms, and essential AWS core services.',
    defaultPriority: 'P1',
    accentHint: '#34D399',
    topics: [
      // Developer Tools & Deployment (12)
      makeTopic(
        'm11',
        1,
        'Developer Tools & Deployment',
        'Git & GitHub',
        'P1',
        'Branch, Merge, Rebase, PR, Conflicts'
      ),
      makeTopic('m11', 2, 'Developer Tools & Deployment', 'NPM', 'P1'),
      makeTopic('m11', 3, 'Developer Tools & Deployment', 'Vite', 'P1'),
      makeTopic(
        'm11',
        4,
        'Developer Tools & Deployment',
        'Postman',
        'P1',
        'Collections, Env Vars, Tests'
      ),
      makeTopic(
        'm11',
        5,
        'Developer Tools & Deployment',
        'Environment Variables',
        'P1',
        '.env, Secrets Hygiene'
      ),
      makeTopic(
        'm11',
        6,
        'Developer Tools & Deployment',
        'Docker Basics',
        'P1',
        'Dockerfile, Images, docker-compose'
      ),
      makeTopic('m11', 7, 'Developer Tools & Deployment', 'Vercel', 'P1'),
      makeTopic('m11', 8, 'Developer Tools & Deployment', 'Netlify', 'P1'),
      makeTopic(
        'm11',
        9,
        'Developer Tools & Deployment',
        'CI/CD',
        'P1',
        'GitHub Actions Lint + Test Pipeline'
      ),
      makeTopic(
        'm11',
        10,
        'Developer Tools & Deployment',
        'Domain & Hosting',
        'P1',
        'DNS A/CNAME, SSL'
      ),
      makeTopic(
        'm11',
        11,
        'Developer Tools & Deployment',
        'Application Monitoring',
        'P1',
        'Structured Logs, Health Checks'
      ),
      makeTopic(
        'm11',
        12,
        'Developer Tools & Deployment',
        'Automated Testing',
        'P1',
        'Jest / Vitest / pytest'
      ),
      // AWS Core Fresher (11)
      makeTopic(
        'm11',
        13,
        'AWS Core Fresher',
        'Shared Responsibility Model',
        'P1'
      ),
      makeTopic(
        'm11',
        14,
        'AWS Core Fresher',
        'IAM',
        'P1',
        'Users, Roles, Policies, Least Privilege'
      ),
      makeTopic(
        'm11',
        15,
        'AWS Core Fresher',
        'EC2',
        'P1',
        'Security Groups, AMI, SSH'
      ),
      makeTopic(
        'm11',
        16,
        'AWS Core Fresher',
        'S3',
        'P1',
        '+ Pre-Signed URLs, Policies, Static Hosting'
      ),
      makeTopic(
        'm11',
        17,
        'AWS Core Fresher',
        'VPC',
        'P1',
        'Subnets, IGW, NAT, Route Tables'
      ),
      makeTopic(
        'm11',
        18,
        'AWS Core Fresher',
        'Lambda',
        'P1',
        'Serverless Triggers, Cold Starts'
      ),
      makeTopic('m11', 19, 'AWS Core Fresher', 'RDS vs. DynamoDB', 'P1'),
      makeTopic('m11', 20, 'AWS Core Fresher', 'ElastiCache (Redis)', 'P1'),
      makeTopic('m11', 21, 'AWS Core Fresher', 'CloudFront (CDN)', 'P1'),
      makeTopic('m11', 22, 'AWS Core Fresher', 'SQS vs. SNS', 'P1'),
      makeTopic('m11', 23, 'AWS Core Fresher', 'CloudWatch vs. CloudTrail', 'P1'),
    ],
  },
  {
    id: 'm12',
    number: 12,
    title: '2027 AI Engineering, Portfolio, Resume & Interviews',
    shortTitle: 'AI & Career',
    description:
      'Applied LLM/RAG literacy, production portfolio polish, ATS resume, STAR behavioral stories, mock interviews, and outreach.',
    defaultPriority: 'P0',
    accentHint: '#F48FB1',
    topics: [
      // AI Engineering Essentials (6)
      makeTopic(
        'm12',
        1,
        'AI Engineering Essentials',
        'LLM APIs',
        'P1',
        'Structured JSON, Tokens, Streaming, Retries'
      ),
      makeTopic(
        'm12',
        2,
        'AI Engineering Essentials',
        'RAG Overview',
        'P1',
        'Chunking, Embeddings, Vector DB, Hallucinations'
      ),
      makeTopic(
        'm12',
        3,
        'AI Engineering Essentials',
        'AI Agents & MCP Overview',
        'P1',
        'Tool/Function Calling'
      ),
      makeTopic(
        'm12',
        4,
        'AI Engineering Essentials',
        'Spec-Driven Dev',
        'P1',
        'requirements.md / tasks.md'
      ),
      makeTopic(
        'm12',
        5,
        'AI Engineering Essentials',
        'Reviewing & Debugging AI-Generated Code',
        'P1'
      ),
      makeTopic(
        'm12',
        6,
        'AI Engineering Essentials',
        '20-Case LLM Evaluation Table',
        'P1'
      ),
      // Portfolio, Resume & Behavioral (9)
      makeTopic(
        'm12',
        7,
        'Portfolio, Resume & Behavioral',
        'Upgrade PeerLearn / CollabMatch',
        'P0',
        'Tests, CI, Arch README, Live URL'
      ),
      makeTopic(
        'm12',
        8,
        'Portfolio, Resume & Behavioral',
        'Ship / Upgrade 1 AI-Evaluated Micro-Service or Demo',
        'P0'
      ),
      makeTopic(
        'm12',
        9,
        'Portfolio, Resume & Behavioral',
        '1-Page ATS Resume',
        'P0',
        'Quantified Impact Bullets'
      ),
      makeTopic(
        'm12',
        10,
        'Portfolio, Resume & Behavioral',
        'Clean GitHub Pinned Repos & .env.example',
        'P0'
      ),
      makeTopic(
        'm12',
        11,
        'Portfolio, Resume & Behavioral',
        '8–10 STAR Behavioral Stories',
        'P0'
      ),
      makeTopic(
        'm12',
        12,
        'Portfolio, Resume & Behavioral',
        '90-Second Self-Introduction',
        'P0'
      ),
      makeTopic(
        'm12',
        13,
        'Portfolio, Resume & Behavioral',
        'Miss Log Discipline',
        'P0',
        '2-Day Re-Solve Rule'
      ),
      makeTopic(
        'm12',
        14,
        'Portfolio, Resume & Behavioral',
        '6+ Timed Mock Interviews',
        'P0',
        'DSA + LLD + CS + HM'
      ),
      makeTopic(
        'm12',
        15,
        'Portfolio, Resume & Behavioral',
        'Tiered Target Company List & Referral Outreach',
        'P0'
      ),
    ],
  },
];
