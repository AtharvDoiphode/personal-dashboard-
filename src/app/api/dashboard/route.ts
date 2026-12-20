import { ObjectId } from 'mongodb';
import { NextResponse, type NextRequest } from 'next/server';
import { getSessionFromRequest } from '@/lib/server/auth';
import { getMissingServerEnv } from '@/lib/server/env';
import { getCollections } from '@/lib/server/mongodb';
import type { DashboardState } from '@/types/dashboard';

const MAX_STATE_BYTES = 2_000_000; // 2 MB

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidDashboardStateShape(value: unknown): value is DashboardState {
  if (!isPlainRecord(value)) return false;
  return (
    typeof value.version === 'number' &&
    isPlainRecord(value.settings) &&
    isPlainRecord(value.theme) &&
    isPlainRecord(value.topicProgress) &&
    isPlainRecord(value.dailyLogs) &&
    Array.isArray(value.missLog) &&
    isPlainRecord(value.challenges)
  );
}

export async function GET(req: NextRequest) {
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

  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  try {
    const { states } = await getCollections();
    const doc = await states.findOne({
      userId: new ObjectId(session.userId),
    });

    return NextResponse.json({
      state: doc?.state ?? null,
      updatedAt: doc ? doc.updatedAt.toISOString() : null,
    });
  } catch (error: unknown) {
    const errName = error instanceof Error ? error.name : 'UnknownError';
    console.error('[api/dashboard GET] error:', errName);
    return NextResponse.json(
      { error: 'Unable to load dashboard state.' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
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

  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  let rawText: string;
  try {
    rawText = await req.text();
  } catch {
    return NextResponse.json(
      { error: 'Unable to read request body.' },
      { status: 400 }
    );
  }

  if (Buffer.byteLength(rawText, 'utf8') > MAX_STATE_BYTES) {
    return NextResponse.json(
      { error: 'Dashboard payload exceeds 2 MB limit.' },
      { status: 413 }
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const candidateState =
    isPlainRecord(parsed) && 'state' in parsed ? parsed.state : parsed;

  if (!isValidDashboardStateShape(candidateState)) {
    return NextResponse.json(
      { error: 'Invalid dashboard state structure.' },
      { status: 400 }
    );
  }

  try {
    const { states } = await getCollections();
    const userId = new ObjectId(session.userId);
    const now = new Date();

    await states.updateOne(
      { userId },
      {
        $set: { state: candidateState, updatedAt: now },
        $setOnInsert: { userId },
      },
      { upsert: true }
    );

    return NextResponse.json({ ok: true, updatedAt: now.toISOString() });
  } catch (error: unknown) {
    const errName = error instanceof Error ? error.name : 'UnknownError';
    console.error('[api/dashboard PUT] error:', errName);
    return NextResponse.json(
      { error: 'Unable to save dashboard state.' },
      { status: 500 }
    );
  }
}
