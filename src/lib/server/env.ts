// Server-only environment helpers.
// Never import this module from a Client Component.

const REQUIRED_SERVER_ENV_KEYS = [
  'MONGODB_URI',
  'PERSONAL_SIGNUP_CODE',
  'SESSION_SECRET',
] as const;

export function getMissingServerEnv(): string[] {
  const missing: string[] = [];
  for (const key of REQUIRED_SERVER_ENV_KEYS) {
    const value = process.env[key];
    if (!value || value.trim().length === 0) {
      missing.push(key);
    }
  }
  return missing;
}

export function getMongoUri(): string {
  const value = process.env.MONGODB_URI?.trim();
  if (!value) {
    throw new Error('MONGODB_URI is not configured');
  }
  return value;
}

export function getMongoDbName(): string {
  return process.env.MONGODB_DB_NAME?.trim() || 'personal_dashboard';
}

export function isAllowMultipleUsers(): boolean {
  return process.env.ALLOW_MULTIPLE_USERS === 'true';
}

export function getPersonalSignupCode(): string {
  const value = process.env.PERSONAL_SIGNUP_CODE?.trim();
  if (!value) {
    throw new Error('PERSONAL_SIGNUP_CODE is not configured');
  }
  return value;
}

export function getSessionSecret(): string {
  const value = process.env.SESSION_SECRET?.trim();
  if (!value) {
    throw new Error('SESSION_SECRET is not configured');
  }
  return value;
}
