import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/auth';
import { getAdminAuditLogs } from '@/lib/dataService';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (session.role !== 'SUPER_ADMIN') {
    return NextResponse.json(
      { error: 'Forbidden: Only SUPER_ADMIN can inspect full audit logs.' },
      { status: 403 }
    );
  }

  const auditLogs = await getAdminAuditLogs();
  return NextResponse.json({ auditLogs });
}
