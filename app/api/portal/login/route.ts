import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  getClientIp,
  verifyPassword,
  signClientJwt,
  setClientAuthCookie,
} from '@/lib/auth';
import { checkDistributedRateLimit, clearRateLimitKey } from '@/lib/rateLimit';
import { verifyTurnstileToken } from '@/lib/turnstile';
import { stripMongoOperators } from '@/lib/sanitize';
import { findClientUserByIdentifier } from '@/lib/dataService';

const PortalLoginSchema = z.object({
  identifier: z.string().min(3, 'Client ID, Email, or Phone is required').max(120),
  password: z.string().min(6, 'Password must be at least 6 characters').max(120),
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rawBody = await req.json();

    const turnstileCheck = await verifyTurnstileToken(rawBody?.turnstileToken, ip);
    if (!turnstileCheck.success) {
      return NextResponse.json(
        { error: turnstileCheck.error || 'Security verification failed.' },
        { status: 400 }
      );
    }

    const cleaned = stripMongoOperators(rawBody);
    const parsed = PortalLoginSchema.safeParse(cleaned);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid login format.' },
        { status: 400 }
      );
    }

    const idKey = parsed.data.identifier.trim().toLowerCase();
    const rateKey = `portal-login:${ip}:${idKey}`;
    const rate = await checkDistributedRateLimit(rateKey, 5, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many failed login attempts. Please try again in ${Math.ceil(
            rate.retryAfterSeconds / 60
          )} minutes.`,
        },
        { status: 429 }
      );
    }

    const user = await findClientUserByIdentifier(parsed.data.identifier);
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid Client ID / Email or password.' },
        { status: 401 }
      );
    }

    if (user.isActive === false) {
      return NextResponse.json(
        {
          error:
            'Your Client Tracking Portal access has been suspended. Please contact your Apex World recruitment officer.',
        },
        { status: 403 }
      );
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        {
          error: `Invalid Client ID / Email or password. (${rate.remaining} attempts remaining)`,
        },
        { status: 401 }
      );
    }

    await clearRateLimitKey(rateKey);

    const jwt = await signClientJwt({
      userId: String(user._id),
      name: user.name,
      email: user.email,
      clientCode: String(user.clientCode || ''),
      linkedRecordType: user.linkedRecordType as 'Worker' | 'VisaInquiry',
      linkedRecordId: String(user.linkedRecordId || ''),
      role: 'CLIENT',
      tokenVersion: typeof user.tokenVersion === 'number' ? user.tokenVersion : 0,
    });

    await setClientAuthCookie(jwt);

    return NextResponse.json({
      success: true,
      clientCode: user.clientCode,
      mustChangePassword: Boolean(user.mustChangePassword),
    });
  } catch (err) {
    console.error('Portal login error:', err);
    return NextResponse.json(
      { error: 'Client portal authentication error.' },
      { status: 500 }
    );
  }
}
