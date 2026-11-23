import { NextRequest, NextResponse } from 'next/server';
import {
  getClientIp,
  verifyPassword,
  signAdminJwt,
  setAdminAuthCookie,
} from '@/lib/auth';
import { checkRateLimit } from '@/lib/rateLimit';
import { stripMongoOperators } from '@/lib/sanitize';
import { LoginSchema } from '@/lib/validations';
import { findAdminUserByEmail, recordAuditLog } from '@/lib/dataService';

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`login:${ip}`, 5, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Security Lockout: Too many failed login attempts from ${ip}. Try again in ${Math.ceil(
            rate.retryAfterSeconds / 60
          )} minutes.`,
        },
        { status: 429 }
      );
    }

    const rawBody = await req.json();
    const cleaned = stripMongoOperators(rawBody);
    const parsed = LoginSchema.safeParse(cleaned);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid credentials format.' },
        { status: 400 }
      );
    }

    const user = await findAdminUserByEmail(parsed.data.email);
    if (!user || !user.isActive) {
      return NextResponse.json(
        { error: 'Invalid email address or password.' },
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

    const tokenPayload = {
      userId: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
    };

    const jwt = await signAdminJwt(tokenPayload);
    await setAdminAuthCookie(jwt);

    await recordAuditLog({
      action: 'ADMIN_LOGIN_SUCCESS',
      category: 'AUTH',
      actor: tokenPayload,
      targetType: 'User',
      targetId: tokenPayload.userId,
      details: `${user.name} (${user.role}) signed into Admin CRM.`,
      ipAddress: ip,
    });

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
