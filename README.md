# Personal Dashboard

![Personal Dashboard Preview](public/demo.gif)

A custom, frosted-glass personal dashboard built for myself — designed as a calm, private workspace to organize daily focus, track progress, log notes, and customize the look and feel in one place.

## Highlights

- **Bento Overview:** Daily focus gauge, progress counters, quick notes, and habit tracking
- **Daily Timetable:** Time-blocked daily schedule with live active-slot highlighting
- **Modular Tracker:** Clean card-based drill-down with status, confidence dots, and inline notes
- **Miss Log & Revisit Queue:** Pattern chart and scheduled follow-ups
- **Streak Challenges:** Flexible day-by-day grids with freeze tokens
- **Live Theme Studio:** Multiple glass themes, custom accent colors, translucency/blur controls, and JSON backup
- **Private Cloud Sync:** Single-owner authentication with signed sessions and MongoDB persistence

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **UI & Language:** React 19, TypeScript
- **Styling & Motion:** Tailwind CSS 4, Framer Motion
- **Data Viz & Icons:** Recharts, Lucide React, `date-fns`
- **Backend & Storage:** Next.js API Routes, MongoDB (`mongodb` driver), Node.js `crypto` (`scrypt` + HMAC-SHA256 `HttpOnly` sessions)
