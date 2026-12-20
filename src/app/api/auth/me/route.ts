import { ObjectId } from 'mongodb';
import { NextResponse, type NextRequest } from 'next/server';
import { getSessionFromRequest, toAuthUser } from '@/lib/server/auth';
import { getMissingServerEnv, isAllowMultipleUsers } from '@/lib/server/env';
import { getCollections } from '@/lib/server/mongodb';

export async function GET(req: NextRequest) {
  const missingKeys = getMissingServerEnv();
  if (missingKeys.length > 0) {
    return NextResponse.json(
      {
        error: 'Backend not configured',
        code: 'NOT_CONFIGURED',
        missingKeys,
        configured: false,
        authenticated: false,
        user: null,
        signupLocked: false,
      },
      { status: 503 }
    );
  }

  try {
    const { users } = await getCollections();
    const userCount = await users.countDocuments();
    const signupLocked = !isAllowMultipleUsers() && userCount >= 1;

    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({
        configured: true,
        authenticated: false,
        user: null,
        signupLocked,
      });
    }

    const userDoc = await users.findOne(
      { _id: new ObjectId(session.userId) },
      { projection: { passwordHash: 0 } }
    );

    if (!userDoc) {
      return NextResponse.json({
        configured: true,
        authenticated: false,
        user: null,
        signupLocked,
      });
    }

    return NextResponse.json({
      configured: true,
      authenticated: true,
      user: toAuthUser(userDoc),
      signupLocked,
    });
  } catch (error: unknown) {
    const errName = error instanceof Error ? error.name : 'UnknownError';
    console.error('[api/auth/me] DB error:', errName);
    return NextResponse.json(
      {
        error:
          'Database unreachable. Check MONGODB_URI and Atlas Network Access.',
        code: 'DB_ERROR',
      },
      { status: 503 }
    );
  }
}
