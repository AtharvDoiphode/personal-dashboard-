'use client';

import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Database,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  RefreshCw,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { useDashboard } from '@/context/DashboardContext';

export function AuthScreen() {
  const {
    authConfigured,
    authDbError,
    missingEnvKeys,
    signupLocked,
    refreshAuth,
    login,
    signup,
  } = useDashboard();

  const [tab, setTab] = useState<'login' | 'signup'>('login');
  const activeTab: 'login' | 'signup' = signupLocked ? 'login' : tab;

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [personalCode, setPersonalCode] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRetry = async () => {
    setRetrying(true);
    try {
      await refreshAuth();
    } finally {
      setRetrying(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!authConfigured || submitting) return;

    setErrorMsg(null);
    setSubmitting(true);

    try {
      if (activeTab === 'login') {
        const result = await login(email, password);
        if (!result.ok) {
          setErrorMsg(result.error ?? 'Invalid email or password.');
        }
      } else {
        const result = await signup({
          displayName,
          email,
          password,
          personalCode,
        });
        if (!result.ok) {
          setErrorMsg(result.error ?? 'Unable to create account.');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="w-full max-w-[440px]"
      >
        <GlassCard glow padding="lg">
          <div className="space-y-6">
            {/* Brand Header */}
            <div className="flex items-center gap-3.5">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-bold tracking-tight text-slate-950"
                style={{
                  backgroundColor: 'var(--accent-hex)',
                  boxShadow: '0 8px 24px -6px var(--accent-glow)',
                }}
              >
                S27
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
                  Personal Dashboard — 2027 SDE Prep
                </h1>
                <p className="text-xs text-[var(--text-muted)]">
                  Protected by your personal access code
                </p>
              </div>
            </div>

            {/* Unconfigured Backend Setup Checklist */}
            {!authConfigured ? (
              <div
                className="space-y-4 rounded-2xl p-4"
                style={{
                  backgroundColor: 'rgba(251, 191, 36, 0.08)',
                  border: '1px solid rgba(251, 191, 36, 0.35)',
                }}
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" />
                  <div className="space-y-1">
                    <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                      MongoDB backend not configured
                    </h2>
                    <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                      Add the missing server environment variables to{' '}
                      <code className="rounded bg-white/10 px-1 py-0.5 text-[11px] text-[var(--text-primary)]">
                        .env.local
                      </code>{' '}
                      (or Vercel Environment Variables) and restart the server.
                    </p>
                  </div>
                </div>

                {missingEnvKeys.length > 0 && (
                  <ul className="space-y-1.5 pl-6 text-xs">
                    {missingEnvKeys.map((key) => (
                      <li
                        key={key}
                        className="flex items-center gap-2 font-mono text-[11px] text-[var(--text-primary)]"
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: '#FBBF24' }}
                        />
                        {key}
                      </li>
                    ))}
                  </ul>
                )}

                <div
                  className="flex items-start gap-2 rounded-xl px-3 py-2.5 text-[11px] leading-relaxed text-[var(--text-muted)]"
                  style={{
                    backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
                  }}
                >
                  <Database className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-hex)]" />
                  <span>
                    For MongoDB Atlas, allow Network Access{' '}
                    <code className="font-mono text-[var(--text-primary)]">
                      0.0.0.0/0
                    </code>{' '}
                    for Vercel. For local dev, you can also use{' '}
                    <code className="font-mono text-[var(--text-primary)]">
                      mongodb://127.0.0.1:27017/personal_dashboard
                    </code>
                    .
                  </span>
                </div>
              </div>
            ) : (
              <>
                {/* DB Unreachable Retry Banner */}
                {authDbError && (
                  <div
                    role="alert"
                    className="space-y-2.5 rounded-2xl p-3.5"
                    style={{
                      backgroundColor: 'rgba(251, 113, 133, 0.12)',
                      border: '1px solid rgba(251, 113, 133, 0.4)',
                    }}
                  >
                    <p className="text-xs leading-relaxed text-[#FDA4AF]">
                      {authDbError}
                    </p>
                    <button
                      type="button"
                      disabled={retrying}
                      onClick={() => void handleRetry()}
                      className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-opacity hover:opacity-90 disabled:opacity-50"
                      style={{
                        backgroundColor: 'rgba(var(--glass-border-base), 0.12)',
                      }}
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${retrying ? 'animate-spin' : ''}`}
                      />
                      Retry connection
                    </button>
                  </div>
                )}

                {/* Segmented Tabs */}
                <div className="space-y-2">
                  <div
                    className="grid grid-cols-2 gap-1 rounded-2xl p-1"
                    style={{
                      backgroundColor: 'rgba(var(--glass-border-base), 0.06)',
                      border:
                        '1px solid rgba(var(--glass-border-base), calc(var(--glass-border-alpha) * 0.9))',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setTab('login');
                        setErrorMsg(null);
                      }}
                      aria-pressed={activeTab === 'login'}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors"
                      style={{
                        backgroundColor:
                          activeTab === 'login'
                            ? 'var(--accent-glow)'
                            : 'transparent',
                        color:
                          activeTab === 'login'
                            ? 'var(--text-primary)'
                            : 'var(--text-muted)',
                      }}
                    >
                      <LogIn className="h-3.5 w-3.5" />
                      Log In
                    </button>

                    <button
                      type="button"
                      disabled={signupLocked}
                      onClick={() => {
                        if (signupLocked) return;
                        setTab('signup');
                        setErrorMsg(null);
                      }}
                      aria-pressed={activeTab === 'signup'}
                      title={
                        signupLocked
                          ? 'Registration is closed after the owner account is created.'
                          : 'Create owner account with your personal code'
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                      style={{
                        backgroundColor:
                          activeTab === 'signup'
                            ? 'var(--accent-glow)'
                            : 'transparent',
                        color:
                          activeTab === 'signup'
                            ? 'var(--text-primary)'
                            : 'var(--text-muted)',
                      }}
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      <span className="truncate">
                        {signupLocked ? 'Closed (Owner Set)' : 'Sign Up'}
                      </span>
                    </button>
                  </div>

                  <p className="text-center text-[11px] text-[var(--text-muted)]">
                    Private single-owner workspace synced to MongoDB.
                  </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  {activeTab === 'signup' && (
                    <div className="space-y-1">
                      <label
                        htmlFor="auth-display-name"
                        className="text-[11px] font-medium text-[var(--text-muted)]"
                      >
                        Display Name
                      </label>
                      <input
                        id="auth-display-name"
                        type="text"
                        required
                        autoComplete="name"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="e.g. Atharv"
                        className="w-full rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)]"
                        style={{
                          backgroundColor:
                            'rgba(var(--glass-border-base), 0.07)',
                          border:
                            '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                        }}
                      />
                    </div>
                  )}

                  <div className="space-y-1">
                    <label
                      htmlFor="auth-email"
                      className="text-[11px] font-medium text-[var(--text-muted)]"
                    >
                      Email
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)]"
                      style={{
                        backgroundColor: 'rgba(var(--glass-border-base), 0.07)',
                        border:
                          '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                      }}
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="auth-password"
                      className="text-[11px] font-medium text-[var(--text-muted)]"
                    >
                      Password{activeTab === 'signup' ? ' (min 8 chars)' : ''}
                    </label>
                    <div className="relative">
                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={activeTab === 'signup' ? 8 : undefined}
                        autoComplete={
                          activeTab === 'login'
                            ? 'current-password'
                            : 'new-password'
                        }
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-xl py-2.5 pl-3.5 pr-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)]"
                        style={{
                          backgroundColor:
                            'rgba(var(--glass-border-base), 0.07)',
                          border:
                            '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? 'Hide password' : 'Show password'
                        }
                        className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {activeTab === 'signup' && (
                    <div className="space-y-1">
                      <label
                        htmlFor="auth-personal-code"
                        className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)]"
                      >
                        <Lock
                          className="h-3 w-3"
                          style={{ color: 'var(--accent-hex)' }}
                        />
                        Personal Code
                      </label>
                      <div className="relative">
                        <input
                          id="auth-personal-code"
                          type={showCode ? 'text' : 'password'}
                          required
                          autoComplete="off"
                          value={personalCode}
                          onChange={(e) => setPersonalCode(e.target.value)}
                          placeholder="Enter your secret signup code"
                          className="w-full rounded-xl py-2.5 pl-3.5 pr-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-hex)]"
                          style={{
                            backgroundColor:
                              'rgba(var(--glass-border-base), 0.07)',
                            border:
                              '1px solid rgba(var(--glass-border-base), var(--glass-border-alpha))',
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowCode((prev) => !prev)}
                          aria-label={
                            showCode
                              ? 'Hide personal code'
                              : 'Show personal code'
                          }
                          className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                        >
                          {showCode ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Required so nobody else can register
                      </p>
                    </div>
                  )}

                  {errorMsg && (
                    <div
                      role="alert"
                      className="rounded-xl px-3 py-2 text-xs text-[#FDA4AF]"
                      style={{
                        backgroundColor: 'rgba(251, 113, 133, 0.14)',
                        border: '1px solid rgba(251, 113, 133, 0.42)',
                      }}
                    >
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-950 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                    style={{
                      backgroundColor: 'var(--accent-hex)',
                      boxShadow: '0 8px 24px -6px var(--accent-glow)',
                    }}
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {activeTab === 'login'
                          ? 'Signing in...'
                          : 'Creating account...'}
                      </>
                    ) : activeTab === 'login' ? (
                      <>
                        <LogIn className="h-4 w-4" />
                        Log In
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-4 w-4" />
                        Create Owner Account
                      </>
                    )}
                  </button>
                </form>
              </>
            )}
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}

export default AuthScreen;
