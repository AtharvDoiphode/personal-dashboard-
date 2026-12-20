import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardProvider } from '@/context/DashboardContext';
import './globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  applicationName: 'SDE 2027 Prep Dashboard',
  title: 'Personal Dashboard — 2027 SDE Prep',
  description:
    'Desktop-first frosted-glass preparation cockpit for the 31-day 2027 SDE-1 interview sprint (Dec 21, 2026 – Jan 20, 2027).',
};

export const viewport: Viewport = {
  themeColor: '#0d0f1d',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[var(--bg-canvas)] font-sans text-[var(--text-primary)]">
        <DashboardProvider>
          <AppShell>{children}</AppShell>
        </DashboardProvider>
      </body>
    </html>
  );
}
