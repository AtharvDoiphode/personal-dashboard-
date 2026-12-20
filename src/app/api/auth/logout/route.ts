import { NextResponse, type NextRequest } from 'next/server';
import { clearSessionCookie } from '@/lib/server/auth';
import { getMissingServerEnv } from '@/lib/server/env';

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

  const response = NextResponse.json({ ok: true }, { status: 200 });
  clearSessionCookie(req, response);
  return response;
}
