import { NextRequest, NextResponse } from 'next/server';
import QRCode from 'qrcode';
import {
  getSessionFromRequest,
  getClientIp,
  hashPassword,
  verifyPassword,
} from '@/lib/auth';
import {
  generateTotpSecret,
  buildOtpAuthUri,
  verifyTotpCode,
  generateBackupCodes,
} from '@/lib/totp';
import {
  findUserByIdWithSecrets,
  saveAdminTwoFactorSetup,
  getDecryptedUserTwoFactorSecret,
  recordAuditLog,
} from '@/lib/dataService';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await findUserByIdWithSecrets(session.userId);
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  return NextResponse.json({
    twoFactorEnabled: Boolean(user.twoFactorEnabled),
    backupCodesRemaining: Array.isArray(user.twoFactorBackupCodes)
      ? user.twoFactorBackupCodes.length
      : 0,
    email: user.email,
    role: user.role,
  });
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const ip = getClientIp(req);
  const body = await req.json().catch(() => ({}));
  const action = String(body?.action || '');

  const user = await findUserByIdWithSecrets(session.userId);
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  if (action === 'generate') {
    const secret = generateTotpSecret();
    const otpauthUri = buildOtpAuthUri({
      secret,
      accountEmail: user.email,
      issuer: 'Apex World CRM',
    });
    const qrCodeDataUrl = await QRCode.toDataURL(otpauthUri, {
      width: 240,
      margin: 2,
      color: { dark: '#06142e', light: '#ffffff' },
    });

    return NextResponse.json({
      secret,
      otpauthUri,
      qrCodeDataUrl,
    });
  }

  if (action === 'enable') {
    const secret = String(body?.secret || '').trim();
    const code = String(body?.code || '').trim();

    if (!secret || !verifyTotpCode(secret, code)) {
      return NextResponse.json(
        { error: 'Invalid 6-digit code. Scan the QR code and enter the current 6-digit code.' },
        { status: 400 }
      );
    }

    const plainBackupCodes = generateBackupCodes(8);
    const hashedBackupCodes = await Promise.all(
      plainBackupCodes.map((c) => hashPassword(c))
    );

    await saveAdminTwoFactorSetup({
      userId: session.userId,
      plainSecret: secret,
      hashedBackupCodes,
      enabled: true,
    });

    await recordAuditLog({
      action: 'ADMIN_2FA_ENABLED',
      category: 'AUTH',
      actor: session,
      targetType: 'User',
      targetId: session.userId,
      details: `${session.name} enabled Authenticator 2FA with 8 one-time recovery codes.`,
      ipAddress: ip,
    });

    return NextResponse.json({
      success: true,
      twoFactorEnabled: true,
      backupCodes: plainBackupCodes,
    });
  }

  if (action === 'disable') {
    const password = String(body?.password || '');
    const code = String(body?.code || '').trim();

    let authorized = false;
    if (password) {
      authorized = await verifyPassword(password, user.passwordHash);
    }
    if (!authorized && code) {
      const currentSecret = getDecryptedUserTwoFactorSecret(user);
      authorized = verifyTotpCode(currentSecret, code);
    }

    if (!authorized) {
      return NextResponse.json(
        { error: 'Please enter your valid account password or current 6-digit authenticator code to disable 2FA.' },
        { status: 401 }
      );
    }

    await saveAdminTwoFactorSetup({
      userId: session.userId,
      plainSecret: '',
      hashedBackupCodes: [],
      enabled: false,
    });

    await recordAuditLog({
      action: 'ADMIN_2FA_DISABLED',
      category: 'AUTH',
      actor: session,
      targetType: 'User',
      targetId: session.userId,
      details: `${session.name} disabled Two-Factor Authentication.`,
      ipAddress: ip,
    });

    return NextResponse.json({
      success: true,
      twoFactorEnabled: false,
    });
  }

  return NextResponse.json({ error: 'Unsupported 2FA action.' }, { status: 400 });
}
