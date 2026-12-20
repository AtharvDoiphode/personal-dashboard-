import Link from 'next/link';
import {
  BookOpenCheck,
  CalendarRange,
  Compass,
  LayoutDashboard,
} from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-2 py-8">
      <GlassCard glow padding="lg" className="w-full max-w-lg text-center">
        <div className="flex flex-col items-center gap-4 py-2">
          <div
            className="flex h-14 w-14 items-center justify-center rounded-2xl"
            style={{
              backgroundColor: 'var(--accent-glow)',
              color: 'var(--accent-hex)',
              border: '1px solid var(--accent-hex)',
            }}
          >
            <Compass className="h-6 w-6" />
          </div>

          <div className="space-y-1.5">
            <p
              className="tabular-nums-strict text-xs font-semibold uppercase tracking-widest"
              style={{ color: 'var(--accent-hex)' }}
            >
              404 · Route not found
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Off the sprint map
            </h1>
            <p className="mx-auto max-w-sm text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
              That page doesn&apos;t exist in your 2027 SDE Prep cockpit. Jump
              back into today&apos;s blocks, syllabus, or the 31-day sprint plan.
            </p>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-slate-950 transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--accent-hex)',
                boxShadow: '0 8px 20px -6px var(--accent-glow)',
              }}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Today Dashboard
            </Link>

            <Link
              href="/syllabus"
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium text-[var(--text-primary)] transition-opacity hover:opacity-85"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                border:
                  '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
              }}
            >
              <BookOpenCheck className="h-3.5 w-3.5" />
              Syllabus
            </Link>

            <Link
              href="/plan"
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium text-[var(--text-primary)] transition-opacity hover:opacity-85"
              style={{
                backgroundColor: 'rgba(var(--glass-border-base), 0.08)',
                border:
                  '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
              }}
            >
              <CalendarRange className="h-3.5 w-3.5" />
              31-Day Plan
            </Link>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
