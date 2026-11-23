import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';
import {
  AUTH_COOKIE_NAME,
  CLIENT_COOKIE_NAME,
  AdminTokenPayload,
  ClientTokenPayload,
  signAdminJwt,
  verifyAdminJwt,
  signClientJwt,
  verifyClientJwt,
} from './jwtEdge';

export {
  AUTH_COOKIE_NAME,
  CLIENT_COOKIE_NAME,
  signAdminJwt,
  verifyAdminJwt,
  signClientJwt,
  verifyClientJwt,
};
export type { AdminTokenPayload, ClientTokenPayload };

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
  return verifyAdminJwt(token);
}

export async function getSessionFromRequest(req: NextRequest): Promise<AdminTokenPayload | null> {
  const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminJwt(token);
}

export async function getClientSessionFromRequest(
  req: NextRequest
): Promise<ClientTokenPayload | null> {
  const token = req.cookies.get(CLIENT_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyClientJwt(token);
}

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.headers.get('x-real-ip') || '127.0.0.1';
}
