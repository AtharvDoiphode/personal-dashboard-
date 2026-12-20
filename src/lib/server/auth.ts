// Server-only authentication, password hashing, session signing, and rate limiting.
// Uses ONLY built-in Node.js `crypto` (no native bcrypt or external JWT libraries).
// Never import this module from a Client Component.

import {
  createHash,
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from 'node:crypto';
import { ObjectId, type WithId } from 'mongodb';
import type { NextRequest, NextResponse } from 'next/server';
import { getPersonalSignupCode, getSessionSecret } from '@/lib/server/env';
import type { AppUserDoc } from '@/lib/server/mongodb';
import type { AuthUser } from '@/types/dashboard';

export const SESSION_COOKIE_NAME = 'sde2027_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const SESSION_TTL_MS = SESSION_TTL_SECONDS * 1000;

export interface SessionPayload {
  userId: string;
  email: string;
  displayName: string;
  exp: number;
}

function sha256(value: string): Buffer {
  return createHash('sha256').update(value, 'utf8').digest();
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input).toString('base64url');
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const derived = scryptSync(password, salt, 64);
  return `scrypt:${salt.toString('hex')}:${derived.toString('hex')}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }

  const saltHex = parts[1];
  const hashHex = parts[2];
  if (!saltHex || !hashHex) {
    return false;
  }

  try {
    const salt = Buffer.from(saltHex, 'hex');
    const expected = Buffer.from(hashHex, 'hex');
    if (salt.length === 0 || expected.length !== 64) {
      return false;
    }
    const actual = scryptSync(password, salt, 64);
    if (actual.length !== expected.length) {
      return false;
    }
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export function verifyPersonalCode(candidate: string): boolean {
  const expected = getPersonalSignupCode();
  const normalizedCandidate = candidate.trim();
  if (normalizedCandidate.length === 0) {
    return false;
  }
  // SHA-256 hash both strings so buffers always have identical length before timingSafeEqual.
  return timingSafeEqual(sha256(normalizedCandidate), sha256(expected));
}

function signTokenPayload(encodedPayload: string): string {
  const secret = getSessionSecret();
  return createHmac('sha256', secret)
    .update(encodedPayload, 'utf8')
    .digest('base64url');
}

export function createSessionToken(payload: Omit<SessionPayload, 'exp'>): string {
  const fullPayload: SessionPayload = {
    userId: payload.userId,
    email: payload.email,
    displayName: payload.displayName,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = base64UrlEncode(JSON.stringify(fullPayload));
  const signature = signTokenPayload(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }

  const [encodedPayload, providedSignature] = parts;
  if (!encodedPayload || !providedSignature) {
    return null;
  }

  try {
    const expectedSignature = signTokenPayload(encodedPayload);
    const sigMatch = timingSafeEqual(
      sha256(providedSignature),
      sha256(expectedSignature)
    );
    if (!sigMatch) {
      return null;
    }

    const parsed: unknown = JSON.parse(base64UrlDecode(encodedPayload));
    if (typeof parsed !== 'object' || parsed === null) {
      return null;
    }

    const record = parsed as Record<string, unknown>;
    if (
      typeof record.userId !== 'string' ||
      !ObjectId.isValid(record.userId) ||
      typeof record.email !== 'string' ||
      typeof record.displayName !== 'string' ||
      typeof record.exp !== 'number'
    ) {
      return null;
    }

    if (record.exp <= Date.now()) {
      return null;
    }

    return {
      userId: record.userId,
      email: record.email,
      displayName: record.displayName,
      exp: record.exp,
    };
  } catch {
    return null;
  }
}

export function getSessionFromRequest(req: NextRequest): SessionPayload | null {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }
  return verifySessionToken(token);
}

function isSecureRequest(req: NextRequest): boolean {
  return (
    req.nextUrl.protocol === 'https:' ||
    req.headers.get('x-forwarded-proto') === 'https' ||
    process.env.VERCEL === '1'
  );
}

export function setSessionCookie(
  req: NextRequest,
  res: NextResponse,
  token: string
): void {
  res.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: isSecureRequest(req),
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(req: NextRequest, res: NextResponse): void {
  res.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: isSecureRequest(req),
    maxAge: 0,
  });
}

// Lightweight in-memory rate limiter (10 attempts per 15 min per key).
// Note: in serverless deployments, instances maintain separate in-memory maps.
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_ATTEMPTS = 10;

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const rateLimitBuckets = new Map<string, RateLimitBucket>();

export function checkAuthRateLimit(key: string): boolean {
  const now = Date.now();
  const normalizedKey = key.toLowerCase();
  const existing = rateLimitBuckets.get(normalizedKey);

  if (!existing || existing.resetAt <= now) {
    rateLimitBuckets.set(normalizedKey, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return true;
  }

  if (existing.count >= RATE_LIMIT_MAX_ATTEMPTS) {
    return false;
  }

  existing.count += 1;
  return true;
}

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return req.headers.get('x-real-ip')?.trim() || 'unknown';
}

export function toAuthUser(doc: WithId<AppUserDoc>): AuthUser {
  return {
    id: doc._id.toHexString(),
    email: doc.email,
    displayName: doc.displayName,
    createdAt: doc.createdAt.toISOString(),
    lastLoginAt: doc.lastLoginAt ? doc.lastLoginAt.toISOString() : null,
  };
}
