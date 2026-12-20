# Personal Dashboard — 2027 SDE Prep

A desktop-first, frosted-glass preparation cockpit built for a focused **31-day 2027 SDE-1 fresher interview sprint** (**Dec 21, 2026 – Jan 20, 2027**). Every study hour, DSA problem, syllabus topic, 2-day mistake revisit, streak challenge, and visual theme persists locally in your browser with zero backend required.

## Route Map

| Route | View | Features & Scope |
| --- | --- | --- |
| `/` | **Today Dashboard** | Hero greeting with day switcher & 31-day sprint strip, **Study Hours** semi-circular arc gauge + `25m`/`50m` Pomodoro timer, animated **DSA Tank** liquid fill widget, **4 daily session blocks (`A–D`)**, **Weekly Habit** dot tracker, **Quick Daily Log**, **Miss Log Queue**, and active sprint snapshot. |
| `/syllabus` | **Syllabus Explorer** | **12 modules / 339 unique topics** across DSA, Core CS, SQL, Networks, Linux, Frontend, Backend & Security, LLD, System Design, DevOps/AWS, and AI/Career. Priority tiers (`P0`/`P1`/`P2`), status cycling, 1–5 confidence stars, per-topic notes, search (`/` shortcut), filters, quick-jump strip, and safe bulk actions. |
| `/plan` | **31-Day Sprint Plan** | **31 sprint days × 4 blocks (`A–D`) = 124 blocks** (`Core Prep`, `Revision Blitz`, `Mock & Launch`, `Warm-Up Rounds`). Interactive Recharts daily hours bar chart, search/phase/status filters, `Detailed` / `Compact Grid` views, jump-to-day scrolling, inline `±0.5h` steppers, and `Open on Today` sync. |
| `/miss-log` | **Miss Log** | **2-day revisit loop** for stuck problems. Quick-add form with 25 pattern suggestions and validated URLs, Recharts **Top Missed Patterns** horizontal bar chart (click-to-filter), urgency badges (`Overdue`, `Due today`, `Tomorrow`, `In Xd`, `Resolved`), `+2d Revisit` tracking, and guarded 2-click deletes. |
| `/challenges` | **Challenges** | **12 sprint challenges across 4 coaches** (`DSA`, `CS & SQL`, `LLD & System`, `Consistency`) with **Joker freeze days** so one rough day freezes a streak instead of resetting it. Daily check-in spotlight strip, circular progress rings, and expandable day-by-day sprint grids. |
| `/look` | **Look & Settings** | **5 theme presets** (`Midnight Glass`, `Velvet Crimson`, `Nailed It Signature`, `Emerald Terminal`, `Arctic Frost` light mode), **6 accent swatches + custom color picker**, live glass sliders (opacity, blur, border brightness, glow), Reduced Motion toggle, profile/goal settings, JSON export/import backup with preview-before-restore, and typed `RESET` confirmation. |

## Tech Stack

- **Framework:** Next.js `16.5.3` (App Router, Turbopack, `cacheComponents`)
- **UI Library:** React `19.3.1` & TypeScript (strict mode)
- **Styling:** Tailwind CSS `4.3.3` with live CSS custom properties
- **Motion:** Framer Motion `15.0.3`
- **Charts:** Recharts `3.11.3`
- **Icons:** Lucide React `1.94.0`
- **Dates:** `date-fns` `4.4.0`
- **Utilities:** `clsx`, `tailwind-merge`

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` (or the port printed in your terminal if `3000` is busy).

Other scripts:

```bash
npx tsc --noEmit   # Type-check without emitting
npm run lint       # Run ESLint
npm run build      # Create production build
npm run start      # Serve production build locally
```

> **Windows PowerShell tip:** If execution policy blocks `npm.ps1` / `npx.ps1`, run `npm.cmd` and `npx.cmd` instead (e.g., `npm.cmd run dev`).

## Deploying to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the repository in Vercel — Next.js App Router is detected automatically.
3. Click **Deploy**.

**Zero environment variables are required** to build, run, or deploy this project.

## Data Persistence & Backups

All dashboard state is stored client-side in browser `localStorage` under the key:

```text
personal_dashboard_sde2027_v1
```

Because data lives in your browser, clearing site storage or switching devices starts a fresh dashboard. Visit **`/look` → Backup & Restore** periodically to download or copy a JSON backup (and restore it safely via the preview confirmation banner).
