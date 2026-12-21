import { NextRequest, NextResponse } from 'next/server';
import {
  getClientIp,
  verifyPassword,
  signAdminJwt,
  setAdminAuthCookie,
  signTwoFactorChallengeJwt,
} from '@/lib/auth';
import { checkDistributedRateLimit, clearRateLimitKey } from '@/lib/rateLimit';
import { verifyTurnstileToken } from '@/lib/turnstile';
import { stripMongoOperators } from '@/lib/sanitize';
import { LoginSchema } from '@/lib/validations';
import {
  findAdminUserByEmail,
  recordAuditLog,
  recordAdminLoginDeviceCheck,
} from '@/lib/dataService';
import { sendSystemEmail, buildOfficeNotificationHtml } from '@/lib/mailer';

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const userAgent = req.headers.get('user-agent') || 'Unknown Browser';

    const rawBody = await req.json();
    const turnstileCheck = await verifyTurnstileToken(rawBody?.turnstileToken, ip);
    if (!turnstileCheck.success) {
      return NextResponse.json(
        { error: turnstileCheck.error || 'Security verification failed.' },
        { status: 400 }
      );
    }

    const cleaned = stripMongoOperators(rawBody);
    const parsed = LoginSchema.safeParse(cleaned);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid credentials format.' },
        { status: 400 }
      );
    }

    const emailKey = parsed.data.email.trim().toLowerCase();
    const rateKey = `admin-login:${ip}:${emailKey}`;
    const rate = await checkDistributedRateLimit(rateKey, 5, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many failed sign-in attempts. Please wait ${Math.ceil(
            rate.retryAfterSeconds / 60
          )} minutes before trying again.`,
        },
        { status: 429 }
      );
    }

    const user = await findAdminUserByEmail(emailKey);
    if (!user || user.isActive === false) {
      return NextResponse.json(
        { error: 'Invalid email address, password, or suspended account.' },
        { status: 401 }
      );
    }

    const validPassword = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!validPassword) {
      return NextResponse.json(
        {
          error: `Invalid email address or password. (${rate.remaining} attempts remaining)`,
        },
        { status: 401 }
      );
    }

    // Password succeeded: clear failed-login counter if no 2FA, or transition to 5-minute 2FA challenge
    if (user.twoFactorEnabled) {
      const challengeToken = await signTwoFactorChallengeJwt({
        userId: String(user._id),
        email: user.email,
        ip,
      });

      return NextResponse.json({
        success: true,
        requiresTwoFactor: true,
        challengeToken,
      });
    }

    await clearRateLimitKey(rateKey);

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
      action: 'ADMIN_LOGIN_SUCCESS',
      category: 'AUTH',
      actor: tokenPayload,
      targetType: 'User',
      targetId: tokenPayload.userId,
      details: `${user.name} (${user.role}) signed into Admin CRM.`,
      ipAddress: ip,
    });

    if (deviceCheck.isSuspiciousNewDevice) {
      await recordAuditLog({
        action: 'SUSPICIOUS_LOGIN_NEW_DEVICE',
        category: 'AUTH',
        actor: tokenPayload,
        targetType: 'User',
        targetId: tokenPayload.userId,
        details: `New IP or browser detected for ${user.name} (${user.email}). IP: ${ip} (prev: ${deviceCheck.previousIp || 'N/A'})`,
        ipAddress: ip,
      });

      // Fire non-blocking email alert to SUPER_ADMIN accounts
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
              title: `New Device or IP Sign-In Detected`,
              badge: 'SECURITY ALERT',
              fields: [
                { label: 'Staff Member', value: `${user.name} (${user.email})` },
                { label: 'Role', value: user.role },
                { label: 'IP Address', value: `${ip} (Previous: ${deviceCheck.previousIp || 'First recorded'})` },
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
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json(
      { error: 'Authentication service error.' },
      { status: 500 }
    );
  }
}
