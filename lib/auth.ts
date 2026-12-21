import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';
import {
  AUTH_COOKIE_NAME,
  CLIENT_COOKIE_NAME,
  AdminTokenPayload,
  ClientTokenPayload,
  TwoFactorChallengePayload,
  signAdminJwt,
  verifyAdminJwt,
  signClientJwt,
  verifyClientJwt,
  signTwoFactorChallengeJwt,
  verifyTwoFactorChallengeJwt,
} from './jwtEdge';
import { connectToDatabase, ensureLocalStore } from './mongodb';
import User from '@/models/User';

export {
  AUTH_COOKIE_NAME,
  CLIENT_COOKIE_NAME,
  signAdminJwt,
  verifyAdminJwt,
  signClientJwt,
  verifyClientJwt,
  signTwoFactorChallengeJwt,
  verifyTwoFactorChallengeJwt,
};
export type { AdminTokenPayload, ClientTokenPayload, TwoFactorChallengePayload };

interface CachedTokenState {
  isActive: boolean;
  tokenVersion: number;
  expiresAt: number;
}

declare global {
  // eslint-disable-next-line no-var
  var apexTokenStateCache: Map<string, CachedTokenState> | undefined;
}

const tokenStateCache: Map<string, CachedTokenState> =
  global.apexTokenStateCache || new Map();
global.apexTokenStateCache = tokenStateCache;

export function invalidateUserTokenCache(userId: string) {
  tokenStateCache.delete(String(userId));
}

async function isTokenVersionActive(
  userId: string,
  tokenVersion = 0
): Promise<boolean> {
  const key = String(userId);
  const now = Date.now();
  const cached = tokenStateCache.get(key);

  if (cached && cached.expiresAt > now) {
    return cached.isActive && cached.tokenVersion === tokenVersion;
  }

  try {
    const { mode } = await connectToDatabase();
    let userDoc: any = null;
    if (mode === 'mongodb') {
      userDoc = await User.findById(key).select('isActive tokenVersion').lean();
    }
    if (!userDoc) {
      const store = ensureLocalStore();
      userDoc = store.users.find((u) => String(u._id) === key) || null;
    }

    if (!userDoc) {
      return false;
    }

    const dbActive = userDoc.isActive !== false;
    const dbVersion = typeof userDoc.tokenVersion === 'number' ? userDoc.tokenVersion : 0;

    tokenStateCache.set(key, {
      isActive: dbActive,
      tokenVersion: dbVersion,
      expiresAt: now + 5000,
    });

    return dbActive && dbVersion === tokenVersion;
  } catch {
    // Fail safe if DB unreachable momentarily during local dev
    return true;
  }
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function setAdminAuthCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 12,
  });
}

export async function clearAdminAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
}

export async function setClientAuthCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(CLIENT_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 24,
  });
}

export async function clearClientAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(CLIENT_COOKIE_NAME);
}

export async function getSessionFromCookies(): Promise<AdminTokenPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = await verifyAdminJwt(token);
  if (!payload) return null;
  const valid = await isTokenVersionActive(payload.userId, payload.tokenVersion ?? 0);
  return valid ? payload : null;
}

export async function getSessionFromRequest(req: NextRequest): Promise<AdminTokenPayload | null> {
  const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = await verifyAdminJwt(token);
  if (!payload) return null;
  const valid = await isTokenVersionActive(payload.userId, payload.tokenVersion ?? 0);
  return valid ? payload : null;
}

export async function getClientSessionFromRequest(
  req: NextRequest
): Promise<ClientTokenPayload | null> {
  const token = req.cookies.get(CLIENT_COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = await verifyClientJwt(token);
  if (!payload) return null;
  const valid = await isTokenVersionActive(payload.userId, payload.tokenVersion ?? 0);
  return valid ? payload : null;
}

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.headers.get('x-real-ip') || '127.0.0.1';
}
