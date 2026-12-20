import { MongoServerError } from 'mongodb';
import { NextResponse, type NextRequest } from 'next/server';
import {
  checkAuthRateLimit,
  createSessionToken,
  getClientIp,
  hashPassword,
  setSessionCookie,
  toAuthUser,
  verifyPersonalCode,
} from '@/lib/server/auth';
import { getMissingServerEnv, isAllowMultipleUsers } from '@/lib/server/env';
import { getCollections } from '@/lib/server/mongodb';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getUtcDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function POST(req: NextRequest) {
  const missingKeys = getMissingServerEnv();
  if (missingKeys.length > 0) {
    return NextResponse.json(
      {
        error: 'Backend not configured',
        code: 'NOT_CONFIGURED',
        missingKeys,
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  if (typeof body !== 'object' || body === null) {
    return NextResponse.json(
      { error: 'Invalid request payload.' },
      { status: 400 }
    );
  }

  const record = body as Record<string, unknown>;
  const rawEmail = typeof record.email === 'string' ? record.email : '';
  const rawPassword =
    typeof record.password === 'string' ? record.password : '';
  const rawDisplayName =
    typeof record.displayName === 'string' ? record.displayName : '';
  const rawPersonalCode =
    typeof record.personalCode === 'string' ? record.personalCode : '';

  const email = rawEmail.trim().toLowerCase();
  const displayName = rawDisplayName.trim();
  const ip = getClientIp(req);

  if (!checkAuthRateLimit(`signup:${ip}:${email || 'none'}`)) {
    return NextResponse.json(
      { error: 'Too many signup attempts. Please try again in 15 minutes.' },
      { status: 429 }
    );
  }

  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: 'Please enter a valid email address.' },
      { status: 400 }
    );
  }

  if (displayName.length < 2 || displayName.length > 60) {
    return NextResponse.json(
      { error: 'Display name must be between 2 and 60 characters.' },
      { status: 400 }
    );
  }

  if (rawPassword.length < 8 || rawPassword.length > 128) {
    return NextResponse.json(
      { error: 'Password must be at least 8 characters.' },
      { status: 400 }
    );
  }

  try {
    const { users, history } = await getCollections();

    // Enforce single-owner lock unless ALLOW_MULTIPLE_USERS=true.
    if (!isAllowMultipleUsers()) {
      const userCount = await users.countDocuments();
      if (userCount >= 1) {
        return NextResponse.json(
          { error: 'Registration is closed for this personal dashboard.' },
          { status: 403 }
        );
      }
    }

    if (!verifyPersonalCode(rawPersonalCode)) {
      return NextResponse.json(
        { error: 'Invalid personal code.' },
        { status: 403 }
      );
    }

    const now = new Date();
    const passwordHash = hashPassword(rawPassword);

    const insertResult = await users.insertOne({
      email,
      displayName,
      passwordHash,
      createdAt: now,
      lastLoginAt: now,
    });

    const user = toAuthUser({
      _id: insertResult.insertedId,
      email,
      displayName,
      passwordHash,
      createdAt: now,
      lastLoginAt: now,
    });

    await history.insertOne({
      userId: insertResult.insertedId,
      dateKey: getUtcDateKey(),
      category: 'auth',
      title: 'Created account',
      details: `Owner registered as ${displayName}`,
      createdAt: now,
    });

    const token = createSessionToken({
      userId: user.id,
      email: user.email,
      displayName: user.displayName,
    });

    const response = NextResponse.json({ user }, { status: 201 });
    setSessionCookie(req, response, token);
    return response;
  } catch (error: unknown) {
    if (error instanceof MongoServerError && error.code === 11000) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      );
    }
    const errName = error instanceof Error ? error.name : 'UnknownError';
    console.error('[api/auth/signup] error:', errName);
    return NextResponse.json(
      { error: 'Unable to create account right now.' },
      { status: 500 }
    );
  }
}
