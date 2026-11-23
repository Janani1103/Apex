import { NextRequest, NextResponse } from 'next/server';
import { getClientSessionFromRequest } from '@/lib/auth';
import { getClientPortalDashboardData } from '@/lib/dataService';

export const dynamic = 'force-dynamic';

/**
 * STRICT ZERO-IDOR ENDPOINT:
 * Extracts userId, linkedRecordType, and linkedRecordId EXCLUSIVELY
 * from the verified HttpOnly CLIENT JWT cookie.
 * Never accepts workerId or clientId from query params or body.
 */
export async function GET(req: NextRequest) {
  const session = await getClientSessionFromRequest(req);
  if (!session || session.role !== 'CLIENT') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const data = await getClientPortalDashboardData(session);
  if (!data) {
    return NextResponse.json(
      { error: 'Client tracking record unavailable or suspended.' },
      { status: 403 }
    );
  }

  return NextResponse.json(data);
}
