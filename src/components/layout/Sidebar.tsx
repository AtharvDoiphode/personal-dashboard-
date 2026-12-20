'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpenCheck,
  CalendarRange,
  Check,
  Clock,
  Download,
  Flame,
  LayoutDashboard,
  LogOut,
  Palette,
  Target,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useDashboard } from '@/context/DashboardContext';
import { WORK_TIMETABLE_SLOTS } from '@/data/timetableData';
import { cn } from '@/lib/utils';
import type { NavRoute } from '@/types/dashboard';

export interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

interface NavItem {
  href: NavRoute;
  label: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { href: '/', label: 'Today', icon: LayoutDashboard },
  { href: '/timetable', label: 'Timetable', icon: Clock },
  { href: '/syllabus', label: 'Syllabus', icon: BookOpenCheck },
  { href: '/plan', label: '31-Day Plan', icon: CalendarRange },
  { href: '/miss-log', label: 'Miss Log', icon: Target },
  { href: '/challenges', label: 'Challenges', icon: Flame },
  { href: '/look', label: 'Look & Theme', icon: Palette },
];

interface SidebarContentProps {
  layoutIdSuffix: string;
  onNavigate?: () => void;
  showCloseButton?: boolean;
  onClose?: () => void;
}

function SidebarContent({
  layoutIdSuffix,
  onNavigate,
  showCloseButton = false,
  onClose,
}: SidebarContentProps) {
  const pathname = usePathname();
  const {
    state,
    activeStudyDay,
    daysUntilStart,
    stats,
    user,
    syncStatus,
    exportBackup,
    logout,
  } = useDashboard();
  const [savedFeedback, setSavedFeedback] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleBackup = () => {
    exportBackup();
    setSavedFeedback(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setSavedFeedback(false);
    }, 1800);
  };

  const countdownText =
    daysUntilStart > 0 ? `${daysUntilStart}d to Jan 15` : 'Round Window Live';

  const syncMeta = (() => {
    if (syncStatus === 'syncing') {
      return { label: 'Syncing', color: '#FBBF24' };
    }
    if (syncStatus === 'synced') {
      return { label: 'Synced', color: '#34D399' };
    }
    if (syncStatus === 'offline') {
      return { label: 'Offline', color: '#94A3B8' };
    }
    if (syncStatus === 'error') {
      return { label: 'Sync err', color: '#FB7185' };
    }
    return { label: 'Cloud', color: 'var(--accent-hex)' };
  })();

  const activeDayLog = state.dailyLogs[activeStudyDay.date];
  const todayWorkSlotsDone = WORK_TIMETABLE_SLOTS.filter((slot) => {
    const slots = activeDayLog?.completedTimetableSlots ?? [];
    if (slots.includes(slot.id)) return true;
    if (
      slot.linkedBlockKey !== undefined &&
      (activeDayLog?.completedBlocks.includes(slot.linkedBlockKey) ?? false)
    ) {
      return true;
    }
    return false;
  }).length;

  const renderBadge = (href: NavRoute) => {
    if (href === '/timetable') {
      return (
        <span
          className="tabular-nums-strict rounded-full px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]"
          style={{
            backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
          }}
        >
          {todayWorkSlotsDone}/{WORK_TIMETABLE_SLOTS.length}
        </span>
      );
    }

    if (href === '/syllabus') {
      return (
        <span
          className="tabular-nums-strict rounded-full px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]"
          style={{
            backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
          }}
        >
          {stats.revisedTopics}/{stats.totalTopics}
        </span>
      );
    }

    if (href === '/plan') {
      return (
        <span
          className="tabular-nums-strict rounded-full px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]"
          style={{
            backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
          }}
        >
          L{activeStudyDay.level}·D{activeStudyDay.day}
        </span>
      );
    }

    if (href === '/miss-log') {
      const hasDue = stats.dueMissCount > 0;
      const count = hasDue ? stats.dueMissCount : stats.unresolvedMissCount;
      if (count === 0) return null;
      return (
        <span
          className="tabular-nums-strict inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
          style={{
            backgroundColor: hasDue
              ? 'var(--accent-glow)'
              : 'rgba(var(--glass-border-base), 0.08)',
            color: hasDue ? 'var(--text-primary)' : 'var(--text-muted)',
          }}
        >
          {hasDue && (
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: 'var(--accent-hex)' }}
            />
          )}
          {count}
        </span>
      );
    }

    if (href === '/challenges') {
      if (stats.activeChallengesCount === 0) return null;
      return (
        <span
          className="tabular-nums-strict rounded-full px-2 py-0.5 text-[11px] font-medium"
          style={{
            backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
            color: 'var(--accent-hex)',
          }}
        >
          {stats.activeChallengesCount}
        </span>
      );
    }

    return null;
  };

  return (
    <div className="glass-panel flex h-full w-full flex-col overflow-y-auto rounded-3xl p-3.5">
      {/* Brand Header */}
      <div className="flex items-center justify-between gap-2 px-1 pb-3">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-3 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-hex)]"
        >
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-sm font-bold tracking-tight text-slate-950 shadow-sm"
            style={{
              backgroundColor: 'var(--accent-hex)',
              boxShadow: '0 6px 20px -4px var(--accent-glow)',
            }}
          >
            S27
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight text-[var(--text-primary)]">
              SDE 2027
            </p>
            <p className="tabular-nums-strict truncate text-[11px] text-[var(--text-muted)]">
              {countdownText}
            </p>
          </div>
        </Link>

        {showCloseButton && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="flex h-8 w-8 items-center justify-center rounded-xl text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
            style={{
              backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Divider */}
      <div
        className="mb-3 h-px w-full"
        style={{
          backgroundColor:
            'rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.9))',
        }}
      />

      {/* Nav Links */}
      <nav aria-label="Main navigation" className="flex-1 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === '/'
              ? pathname === '/'
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                'relative flex items-center justify-between gap-2 rounded-2xl px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={`sidebar-active-pill-${layoutIdSuffix}`}
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="pointer-events-none absolute inset-0 rounded-2xl"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.1)',
                    border:
                      '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) + 0.08))',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08)',
                  }}
                />
              )}

              <span className="relative z-10 flex min-w-0 items-center gap-2.5">
                <Icon
                  className="h-4 w-4 shrink-0"
                  style={isActive ? { color: 'var(--accent-hex)' } : undefined}
                />
                <span className="truncate">{item.label}</span>
              </span>

              <span className="relative z-10 shrink-0">
                {renderBadge(item.href)}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Mastery Footer Card */}
      <div
        className="mt-4 rounded-2xl p-3.5"
        style={{
          backgroundColor: 'rgba(var(--glass-border-base), 0.05)',
          border:
            '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.85))',
        }}
      >
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium text-[var(--text-primary)]">
            Syllabus Mastery
          </span>
          <span
            className="tabular-nums-strict font-semibold"
            style={{ color: 'var(--accent-hex)' }}
          >
            {stats.overallPct}%
          </span>
        </div>

        <div
          className="h-1.5 w-full overflow-hidden rounded-full"
          style={{
            backgroundColor: 'rgba(var(--glass-border-base), 0.1)',
          }}
        >
          <div
            className="h-full rounded-full transition-[width] duration-300 ease-out"
            style={{
              width: `${stats.overallPct}%`,
              backgroundColor: 'var(--accent-hex)',
            }}
          />
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
          <span className="tabular-nums-strict">P0: {stats.p0Pct}%</span>
          <span
            className="rounded-md px-1.5 py-0.5 font-medium text-[var(--text-primary)]"
            style={{
              backgroundColor: 'rgba(var(--glass-border-base), 0.09)',
            }}
          >
            {state.settings.primaryLanguage}
          </span>
        </div>

        <button
          type="button"
          onClick={handleBackup}
          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-opacity hover:opacity-90"
          style={{
            backgroundColor: savedFeedback
              ? 'var(--accent-glow)'
              : 'rgba(var(--glass-border-base), 0.08)',
            border:
              '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.9))',
          }}
        >
          {savedFeedback ? (
            <>
              <Check
                className="h-3.5 w-3.5"
                style={{ color: 'var(--accent-hex)' }}
              />
              <span>Saved</span>
            </>
          ) : (
            <>
              <Download className="h-3.5 w-3.5" />
              <span>Backup JSON</span>
            </>
          )}
        </button>

        {user && (
          <div
            className="mt-2.5 flex items-center justify-between gap-2 pt-2.5"
            style={{
              borderTop: '1px solid rgba(var(--glass-border-base), 0.08)',
            }}
          >
            <div className="min-w-0">
              <p className="truncate text-[11px] font-medium text-[var(--text-primary)]">
                {user.displayName}
              </p>
              <p className="inline-flex items-center gap-1 text-[10px] text-[var(--text-muted)]">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: syncMeta.color }}
                />
                {syncMeta.label}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void logout()}
              title="Sign Out"
              aria-label="Sign Out"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.07)',
                border:
                  '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.8))',
              }}
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function Sidebar({ open, onClose }: SidebarProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  return (
    <>
      {/* Persistent Desktop Floating Rail */}
      <aside
        aria-label="Sidebar"
        className="sticky top-5 hidden h-[calc(100vh-2.5rem)] w-[252px] shrink-0 lg:block"
      >
        <SidebarContent layoutIdSuffix="desktop" />
      </aside>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.button
              type="button"
              aria-label="Close navigation backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onClose}
              className="fixed inset-0 bg-black/55 backdrop-blur-sm"
            />
            <motion.aside
              aria-label="Mobile navigation"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative z-10 h-full w-[276px] max-w-[85vw] p-3"
            >
              <SidebarContent
                layoutIdSuffix="mobile"
                onNavigate={onClose}
                showCloseButton
                onClose={onClose}
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Sidebar;
