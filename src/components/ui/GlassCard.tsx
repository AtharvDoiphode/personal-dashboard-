'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type GlassCardElement = 'div' | 'section' | 'article';
type GlassCardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface GlassCardProps {
  children: ReactNode;
  className?: string;
  glow?: boolean;
  interactive?: boolean;
  padding?: GlassCardPadding;
  as?: GlassCardElement;
}

const PADDING_CLASSES: Record<GlassCardPadding, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export function GlassCard({
  children,
  className,
  glow = false,
  interactive = false,
  padding = 'md',
  as = 'div',
}: GlassCardProps) {
  const Component = as;

  return (
    <Component
      className={cn(
        'glass-panel relative overflow-hidden rounded-[24px]',
        interactive && 'glass-panel-interactive',
        PADDING_CLASSES[padding],
        className
      )}
    >
      {glow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full blur-3xl transition-opacity duration-300"
          style={{
            background: 'var(--accent-glow)',
            opacity: 'calc(var(--glow-intensity) * 0.9)',
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </Component>
  );
}

export default GlassCard;
