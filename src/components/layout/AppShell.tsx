'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { Menu } from 'lucide-react';
import { AuthGate } from '@/components/auth/AuthGate';
import { AmbientBackground } from '@/components/layout/AmbientBackground';
import { Sidebar } from '@/components/layout/Sidebar';
import { useDashboard } from '@/context/DashboardContext';

export interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { daysUntilStart } = useDashboard();

  const countdownLabel =
    daysUntilStart > 0 ? `${daysUntilStart}d left` : 'Live';

  return (
    <>
      <AmbientBackground />

      <AuthGate>
        <div className="mx-auto flex min-h-screen max-w-[1600px] flex-col gap-4 p-4 lg:flex-row lg:gap-5 lg:p-5">
          {/* Compact Mobile Top Header */}
          <header className="glass-panel flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 lg:hidden">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-primary)] transition-opacity hover:opacity-85"
                style={{
                  backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                }}
              >
                <Menu className="h-4 w-4" />
              </button>
              <Link
                href="/"
                className="text-sm font-semibold tracking-tight text-[var(--text-primary)]"
              >
                SDE 2027
              </Link>
            </div>

            <span
              className="tabular-nums-strict rounded-full px-3 py-1 text-xs font-medium"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                color: 'var(--accent-hex)',
                border:
                  '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
              }}
            >
              {countdownLabel}
            </span>
          </header>

          <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

          <main className="min-w-0 flex-1 pb-8">{children}</main>
        </div>
      </AuthGate>
    </>
  );
}

export default AppShell;
