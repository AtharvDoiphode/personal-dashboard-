import { NextResponse, type NextRequest } from 'next/server';
import {
  checkAuthRateLimit,
  createSessionToken,
  getClientIp,
  setSessionCookie,
  toAuthUser,
  verifyPassword,
} from '@/lib/server/auth';
import { getMissingServerEnv } from '@/lib/server/env';
import { getCollections } from '@/lib/server/mongodb';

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
  const email = rawEmail.trim().toLowerCase();
  const ip = getClientIp(req);

  if (!checkAuthRateLimit(`login:${ip}:${email || 'none'}`)) {
    return NextResponse.json(
      { error: 'Too many login attempts. Please try again in 15 minutes.' },
      { status: 429 }
    );
  }

  if (!email || !rawPassword) {
    return NextResponse.json(
      { error: 'Invalid email or password.' },
      { status: 401 }
    );
  }

  try {
    const { users, history } = await getCollections();
    const userDoc = await users.findOne({ email });

    if (!userDoc || !verifyPassword(rawPassword, userDoc.passwordHash)) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const now = new Date();
    await users.updateOne({ _id: userDoc._id }, { $set: { lastLoginAt: now } });

    await history.insertOne({
      userId: userDoc._id,
      dateKey: getUtcDateKey(),
      category: 'auth',
      title: 'Signed in',
      details: null,
      createdAt: now,
    });

    const user = toAuthUser({ ...userDoc, lastLoginAt: now });
    const token = createSessionToken({
      userId: user.id,
      email: user.email,
      displayName: user.displayName,
    });

    const response = NextResponse.json({ user }, { status: 200 });
    setSessionCookie(req, response, token);
    return response;
  } catch (error: unknown) {
    const errName = error instanceof Error ? error.name : 'UnknownError';
    console.error('[api/auth/login] error:', errName);
    return NextResponse.json(
      { error: 'Unable to sign in right now.' },
      { status: 500 }
    );
  }
}
