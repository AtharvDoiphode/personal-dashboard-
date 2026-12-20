'use client';

import type { ReactNode } from 'react';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { GlassCard } from '@/components/ui/GlassCard';
import { useDashboard } from '@/context/DashboardContext';

export interface AuthGateProps {
  children: ReactNode;
}

export function AuthGate({ children }: AuthGateProps) {
  const { authLoading, user } = useDashboard();

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <GlassCard glow padding="md" className="w-full max-w-xs text-center">
          <div className="flex flex-col items-center gap-3 py-2">
            <div
              className="h-10 w-10 animate-pulse rounded-2xl"
              style={{ backgroundColor: 'var(--accent-glow)' }}
            />
            <p className="text-xs font-medium text-[var(--text-muted)]">
              Checking your session...
            </p>
          </div>
        </GlassCard>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return <>{children}</>;
}

export default AuthGate;
