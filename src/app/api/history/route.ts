import { ObjectId, type Filter, type WithId } from 'mongodb';
import { NextResponse, type NextRequest } from 'next/server';
import { getSessionFromRequest } from '@/lib/server/auth';
import { getMissingServerEnv } from '@/lib/server/env';
import {
  getCollections,
  type ActivityHistoryDoc,
} from '@/lib/server/mongodb';
import type { HistoryCategory, HistoryEvent } from '@/types/dashboard';

const ALLOWED_CATEGORIES = new Set<HistoryCategory>([
  'auth',
  'topic',
  'dsa',
  'session',
  'hours',
  'miss_log',
  'challenge',
  'timetable',
  'settings',
  'backup',
]);

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

function isHistoryCategory(value: string): value is HistoryCategory {
  return ALLOWED_CATEGORIES.has(value as HistoryCategory);
}

function toHistoryEvent(doc: WithId<ActivityHistoryDoc>): HistoryEvent {
  const event: HistoryEvent = {
    id: doc._id.toHexString(),
    dateKey: doc.dateKey,
    category: doc.category,
    title: doc.title,
    createdAt: doc.createdAt.toISOString(),
  };
  if (doc.details && doc.details.length > 0) {
    event.details = doc.details;
  }
  return event;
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

  const categoryParam = req.nextUrl.searchParams.get('category')?.trim() ?? '';
  const limitRaw = Number(req.nextUrl.searchParams.get('limit') ?? '100');
  const limit = Number.isFinite(limitRaw)
    ? Math.max(1, Math.min(250, Math.round(limitRaw)))
    : 100;

  try {
    const { history } = await getCollections();
    const filter: Filter<ActivityHistoryDoc> = {
      userId: new ObjectId(session.userId),
    };

    if (categoryParam && isHistoryCategory(categoryParam)) {
      filter.category = categoryParam;
    }

    const docs = await history
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();

    return NextResponse.json({ events: docs.map(toHistoryEvent) });
  } catch (error: unknown) {
    const errName = error instanceof Error ? error.name : 'UnknownError';
    console.error('[api/history GET] error:', errName);
    return NextResponse.json(
      { error: 'Unable to fetch activity history.' },
      { status: 500 }
    );
  }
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

  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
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
  const rawCategory =
    typeof record.category === 'string' ? record.category.trim() : '';
  const rawTitle = typeof record.title === 'string' ? record.title.trim() : '';
  const rawDetails =
    typeof record.details === 'string' ? record.details.trim() : '';
  const rawDateKey =
    typeof record.dateKey === 'string' ? record.dateKey.trim() : '';

  if (!isHistoryCategory(rawCategory)) {
    return NextResponse.json(
      { error: 'Invalid history category.' },
      { status: 400 }
    );
  }

  if (!rawTitle) {
    return NextResponse.json(
      { error: 'Event title is required.' },
      { status: 400 }
    );
  }

  const dateKey = DATE_KEY_RE.test(rawDateKey)
    ? rawDateKey
    : new Date().toISOString().slice(0, 10);
  const title = rawTitle.slice(0, 140);
  const details = rawDetails ? rawDetails.slice(0, 400) : null;
  const now = new Date();
  const userId = new ObjectId(session.userId);

  try {
    const { history } = await getCollections();
    const insertResult = await history.insertOne({
      userId,
      dateKey,
      category: rawCategory,
      title,
      details,
      createdAt: now,
    });

    const event = toHistoryEvent({
      _id: insertResult.insertedId,
      userId,
      dateKey,
      category: rawCategory,
      title,
      details,
      createdAt: now,
    });

    return NextResponse.json({ event }, { status: 201 });
  } catch (error: unknown) {
    const errName = error instanceof Error ? error.name : 'UnknownError';
    console.error('[api/history POST] error:', errName);
    return NextResponse.json(
      { error: 'Unable to record history event.' },
      { status: 500 }
    );
  }
}
