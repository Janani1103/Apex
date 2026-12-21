import { NextRequest, NextResponse } from 'next/server';
import {
  getClientIp,
  verifyTwoFactorChallengeJwt,
  verifyPassword,
  signAdminJwt,
  setAdminAuthCookie,
} from '@/lib/auth';
import { checkDistributedRateLimit, clearRateLimitKey } from '@/lib/rateLimit';
import { verifyTotpCode } from '@/lib/totp';
import {
  findUserByIdWithSecrets,
  getDecryptedUserTwoFactorSecret,
  updateUserBackupCodes,
  recordAuditLog,
  recordAdminLoginDeviceCheck,
} from '@/lib/dataService';
import { sendSystemEmail, buildOfficeNotificationHtml } from '@/lib/mailer';

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const userAgent = req.headers.get('user-agent') || 'Unknown Browser';
    const body = await req.json().catch(() => ({}));

    const challengeToken = String(body?.challengeToken || '');
    const code = String(body?.code || '').trim();

    if (!challengeToken || !code) {
      return NextResponse.json(
        { error: 'Verification code is required.' },
        { status: 400 }
      );
    }

    const challenge = await verifyTwoFactorChallengeJwt(challengeToken);
    if (!challenge) {
      return NextResponse.json(
        { error: 'Your 2FA verification session expired. Please sign in again.' },
        { status: 401 }
      );
    }

    const rateKey = `admin-2fa:${ip}:${challenge.userId}`;
    const rate = await checkDistributedRateLimit(rateKey, 5, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many invalid 2FA attempts. Please wait ${Math.ceil(
            rate.retryAfterSeconds / 60
          )} minutes.`,
        },
        { status: 429 }
      );
    }

    const user = await findUserByIdWithSecrets(challenge.userId);
    if (!user || user.isActive === false || !user.twoFactorEnabled) {
      return NextResponse.json(
        { error: 'Account unavailable or 2FA state changed. Please sign in again.' },
        { status: 401 }
      );
    }

    const secret = getDecryptedUserTwoFactorSecret(user);
    let verified = verifyTotpCode(secret, code);
    let usedBackupCode = false;

    if (!verified && Array.isArray(user.twoFactorBackupCodes)) {
      const normalizedBackup = code.toUpperCase().trim();
      const remainingHashes: string[] = [];
      for (const hash of user.twoFactorBackupCodes) {
        if (!verified && (await verifyPassword(normalizedBackup, hash))) {
          verified = true;
          usedBackupCode = true;
        } else {
          remainingHashes.push(hash);
        }
      }
      if (usedBackupCode) {
        await updateUserBackupCodes(String(user._id), remainingHashes);
      }
    }

    if (!verified) {
      return NextResponse.json(
        {
          error: `Invalid 6-digit authenticator or recovery code. (${rate.remaining} attempts remaining)`,
        },
        { status: 401 }
      );
    }

    await clearRateLimitKey(rateKey);
    await clearRateLimitKey(`admin-login:${ip}:${user.email.toLowerCase()}`);

    const tokenPayload = {
      userId: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      tokenVersion: typeof user.tokenVersion === 'number' ? user.tokenVersion : 0,
    };

    const jwt = await signAdminJwt(tokenPayload);
    await setAdminAuthCookie(jwt);

    const deviceCheck = await recordAdminLoginDeviceCheck({
      userId: tokenPayload.userId,
      ip,
      userAgent,
    });

    await recordAuditLog({
      action: usedBackupCode ? 'ADMIN_LOGIN_2FA_BACKUP_USED' : 'ADMIN_LOGIN_2FA_SUCCESS',
      category: 'AUTH',
      actor: tokenPayload,
      targetType: 'User',
      targetId: tokenPayload.userId,
      details: `${user.name} completed Two-Factor Authentication${
        usedBackupCode ? ' using a one-time recovery backup code' : ''
      }.`,
      ipAddress: ip,
    });

    if (deviceCheck.isSuspiciousNewDevice) {
      await recordAuditLog({
        action: 'SUSPICIOUS_LOGIN_NEW_DEVICE',
        category: 'AUTH',
        actor: tokenPayload,
        targetType: 'User',
        targetId: tokenPayload.userId,
        details: `New IP or browser detected for ${user.name} (${user.email}). IP: ${ip}`,
        ipAddress: ip,
      });

      const recipients =
        deviceCheck.superAdminEmails.length > 0
          ? deviceCheck.superAdminEmails
          : ['admin@apexworldagencies.com'];
      void Promise.all(
        recipients.map((adminEmail) =>
          sendSystemEmail({
            to: adminEmail,
            subject: `[SECURITY ALERT] New Device / IP Sign-In — ${user.name}`,
            html: buildOfficeNotificationHtml({
              title: `New Device or IP Sign-In Detected (2FA Verified)`,
              badge: 'SECURITY ALERT',
              fields: [
                { label: 'Staff Member', value: `${user.name} (${user.email})` },
                { label: 'IP Address', value: ip },
                { label: 'Browser / Device', value: userAgent },
                { label: 'Timestamp', value: new Date().toUTCString() },
              ],
            }),
          })
        )
      ).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      user: tokenPayload,
      usedBackupCode,
    });
  } catch (err) {
    console.error('2FA verify error:', err);
    return NextResponse.json(
      { error: 'Two-factor verification error.' },
      { status: 500 }
    );
  }
}
