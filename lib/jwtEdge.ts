import { SignJWT, jwtVerify } from 'jose';
import type { UserRole } from '@/models/User';

export const AUTH_COOKIE_NAME = 'apex_admin_token';
export const CLIENT_COOKIE_NAME = 'apex_client_token';

const getJwtSecretKey = () => {
  const secret =
    process.env.JWT_SECRET || 'apex-world-super-secret-jwt-key-2026-enterprise-9988776655';
  return new TextEncoder().encode(secret);
};

export interface AdminTokenPayload {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  tokenVersion?: number;
}

export interface ClientTokenPayload {
  userId: string;
  name: string;
  email: string;
  clientCode: string;
  linkedRecordType: 'Worker' | 'VisaInquiry';
  linkedRecordId: string;
  role: 'CLIENT';
  tokenVersion?: number;
}

export interface TwoFactorChallengePayload {
  userId: string;
  email: string;
  purpose: '2fa_challenge';
  ip: string;
}

export async function signAdminJwt(payload: AdminTokenPayload): Promise<string> {
  return new SignJWT({ ...payload, tokenVersion: payload.tokenVersion ?? 0 })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setIssuer('apex-world-crm')
    .setExpirationTime('12h')
    .sign(getJwtSecretKey());
}

export async function verifyAdminJwt(token: string): Promise<AdminTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey(), {
      issuer: 'apex-world-crm',
    });
    if (payload.role !== 'SUPER_ADMIN' && payload.role !== 'STAFF') {
      return null;
    }
    return {
      userId: String(payload.userId),
      name: String(payload.name),
      email: String(payload.email),
      role: payload.role as UserRole,
      tokenVersion: typeof payload.tokenVersion === 'number' ? payload.tokenVersion : 0,
    };
  } catch {
    return null;
  }
}

export async function signTwoFactorChallengeJwt(
  payload: Omit<TwoFactorChallengePayload, 'purpose'>
): Promise<string> {
  return new SignJWT({ ...payload, purpose: '2fa_challenge' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setIssuer('apex-world-crm-2fa')
    .setExpirationTime('5m')
    .sign(getJwtSecretKey());
}

export async function verifyTwoFactorChallengeJwt(
  token: string
): Promise<TwoFactorChallengePayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey(), {
      issuer: 'apex-world-crm-2fa',
    });
    if (payload.purpose !== '2fa_challenge') return null;
    return {
      userId: String(payload.userId),
      email: String(payload.email),
      purpose: '2fa_challenge',
      ip: String(payload.ip || ''),
    };
  } catch {
    return null;
  }
}

export async function signClientJwt(payload: ClientTokenPayload): Promise<string> {
  return new SignJWT({ ...payload, tokenVersion: payload.tokenVersion ?? 0 })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setIssuer('apex-world-portal')
    .setExpirationTime('24h')
    .sign(getJwtSecretKey());
}

export async function verifyClientJwt(token: string): Promise<ClientTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey(), {
      issuer: 'apex-world-portal',
    });
    if (payload.role !== 'CLIENT') {
      return null;
    }
    return {
      userId: String(payload.userId),
      name: String(payload.name),
      email: String(payload.email),
      clientCode: String(payload.clientCode),
      linkedRecordType: payload.linkedRecordType as 'Worker' | 'VisaInquiry',
      linkedRecordId: String(payload.linkedRecordId),
      role: 'CLIENT',
      tokenVersion: typeof payload.tokenVersion === 'number' ? payload.tokenVersion : 0,
    };
  } catch {
    return null;
  }
}
