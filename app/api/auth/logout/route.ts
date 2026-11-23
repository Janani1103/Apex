import { NextRequest, NextResponse } from 'next/server';
import {
  clearAdminAuthCookie,
  getSessionFromRequest,
  getClientIp,
} from '@/lib/auth';
import { recordAuditLog } from '@/lib/dataService';

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (session) {
    await recordAuditLog({
      action: 'ADMIN_LOGOUT',
      category: 'AUTH',
      actor: session,
      targetType: 'User',
      targetId: session.userId,
      details: `${session.name} signed out of Admin CRM.`,
      ipAddress: getClientIp(req),
    });
  }
  await clearAdminAuthCookie();
  return NextResponse.json({ success: true });
}
