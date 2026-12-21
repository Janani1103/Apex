import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, getClientIp } from '@/lib/auth';
import {
  getAdminAllUsers,
  revokeAllUserSessions,
  setUserAccountActiveState,
} from '@/lib/dataService';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (session.role !== 'SUPER_ADMIN') {
    return NextResponse.json(
      { error: 'Forbidden: Only Super Admins can manage user sessions and accounts.' },
      { status: 403 }
    );
  }

  const users = await getAdminAllUsers();
  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (session.role !== 'SUPER_ADMIN') {
    return NextResponse.json(
      { error: 'Forbidden: Only Super Admins can perform session revocation or account suspension.' },
      { status: 403 }
    );
  }

  const ip = getClientIp(req);
  const body = await req.json().catch(() => ({}));
  const action = String(body?.action || '');
  const targetUserId = String(body?.userId || '');

  if (!targetUserId) {
    return NextResponse.json({ error: 'Missing userId.' }, { status: 400 });
  }

  if (action === 'revoke_sessions') {
    const updated = await revokeAllUserSessions({
      targetUserId,
      actor: session,
      ipAddress: ip,
    });
    if (!updated) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }
    const users = await getAdminAllUsers();
    return NextResponse.json({
      success: true,
      message: `All active devices signed out for ${updated.name}.`,
      users,
    });
  }

  if (action === 'toggle_active') {
    if (targetUserId === session.userId && body?.isActive === false) {
      return NextResponse.json(
        { error: 'You cannot suspend your own currently signed-in Super Admin account.' },
        { status: 400 }
      );
    }

    const updated = await setUserAccountActiveState({
      targetUserId,
      isActive: Boolean(body?.isActive),
      actor: session,
      ipAddress: ip,
    });
    if (!updated) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }
    const users = await getAdminAllUsers();
    return NextResponse.json({
      success: true,
      message: `${updated.name} has been ${updated.isActive ? 'reactivated' : 'suspended'}.`,
      users,
    });
  }

  return NextResponse.json({ error: 'Unsupported action.' }, { status: 400 });
}
