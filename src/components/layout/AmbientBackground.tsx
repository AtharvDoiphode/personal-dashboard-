'use client';

import { useDashboard } from '@/context/DashboardContext';
import { cn } from '@/lib/utils';

const NOISE_SVG_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")";

export function AmbientBackground() {
  const { state, activeTheme } = useDashboard();
  const animate = !state.theme.reducedMotion;
  const baseOpacity = activeTheme.isLight ? 0.55 : 0.42;
  const orbOpacity = Math.max(
    0.05,
    Math.min(0.85, state.theme.glowIntensity * baseOpacity + 0.14)
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-colors duration-300"
      style={{ backgroundColor: 'var(--bg-canvas)' }}
    >
      {/* Orb 1 — top left */}
      <div
        className={cn(
          'absolute -left-[12%] -top-[14%] h-[58vw] max-h-[760px] w-[58vw] max-w-[760px] rounded-full blur-[110px] transition-opacity duration-500',
          animate && 'orb-animate-1'
        )}
        style={{
          background:
            'radial-gradient(circle, var(--orb-1) 0%, transparent 70%)',
          opacity: orbOpacity,
        }}
      />

      {/* Orb 2 — mid right */}
      <div
        className={cn(
          'absolute -right-[10%] top-[12%] h-[52vw] max-h-[680px] w-[52vw] max-w-[680px] rounded-full blur-[115px] transition-opacity duration-500',
          animate && 'orb-animate-2'
        )}
        style={{
          background:
            'radial-gradient(circle, var(--orb-2) 0%, transparent 72%)',
          opacity: orbOpacity * 0.92,
        }}
      />

      {/* Orb 3 — bottom center-left */}
      <div
        className={cn(
          'absolute -bottom-[18%] left-[18%] h-[50vw] max-h-[660px] w-[50vw] max-w-[660px] rounded-full blur-[120px] transition-opacity duration-500',
          animate && 'orb-animate-3'
        )}
        style={{
          background:
            'radial-gradient(circle, var(--orb-3) 0%, transparent 72%)',
          opacity: orbOpacity * 0.84,
        }}
      />

      {/* Subtle velvety grain overlay */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: NOISE_SVG_DATA_URI,
          backgroundRepeat: 'repeat',
          backgroundSize: '180px 180px',
          opacity: activeTheme.isLight ? 0.018 : 0.028,
        }}
      />
    </div>
  );
}

export default AmbientBackground;
