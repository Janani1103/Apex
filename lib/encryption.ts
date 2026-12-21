import crypto from 'crypto';

const ENC_PREFIX = 'enc:v1:';
let warnedDevKey = false;

function getEncryptionKeyBuffer(): Buffer {
  const raw = process.env.ENCRYPTION_KEY?.trim();
  if (raw) {
    if (/^[0-9a-fA-F]{64}$/.test(raw)) {
      return Buffer.from(raw, 'hex');
    }
    return crypto.createHash('sha256').update(raw).digest();
  }

  const isRemoteProduction =
    process.env.NODE_ENV === 'production' &&
    Boolean(
      process.env.VERCEL ||
        (process.env.NEXT_PUBLIC_SITE_URL &&
          !process.env.NEXT_PUBLIC_SITE_URL.includes('localhost') &&
          !process.env.NEXT_PUBLIC_SITE_URL.includes('127.0.0.1'))
    );

  if (isRemoteProduction) {
    throw new Error(
      'CRITICAL SECURITY ERROR: ENCRYPTION_KEY (64-char hex) must be set in production.'
    );
  }

  if (!warnedDevKey) {
    warnedDevKey = true;
    console.warn(
      '[APEX SECURITY] ENCRYPTION_KEY not set — using deterministic development key. Set ENCRYPTION_KEY in production.'
    );
  }

  const fallbackSeed =
    process.env.JWT_SECRET || 'apex-world-dev-aes-256-gcm-fallback-key-2026';
  return crypto.createHash('sha256').update(fallbackSeed).digest();
}

/**
 * Encrypts sensitive PII using AES-256-GCM.
 * Output format: enc:v1:<ivHex>:<authTagHex>:<cipherHex>
 */
export function encryptField(plaintext?: string | null): string {
  if (!plaintext || typeof plaintext !== 'string') return '';
  const trimmed = plaintext.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith(ENC_PREFIX)) return trimmed;

  const key = getEncryptionKeyBuffer();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(trimmed, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return `${ENC_PREFIX}${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
}

/**
 * Decrypts AES-256-GCM field values.
 * Backward compatible: returns legacy plaintext records cleanly if enc:v1: prefix is absent.
 */
export function decryptField(value?: string | null): string {
  if (!value || typeof value !== 'string') return '';
  if (!value.startsWith(ENC_PREFIX)) {
    return value;
  }

  try {
    const body = value.slice(ENC_PREFIX.length);
    const [ivHex, authTagHex, cipherHex] = body.split(':');
    if (!ivHex || !authTagHex || !cipherHex) return value;

    const key = getEncryptionKeyBuffer();
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    const ciphertext = Buffer.from(cipherHex, 'hex');

    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return decrypted.toString('utf8');
  } catch (err) {
    console.warn('[APEX SECURITY] Field decryption warning:', err);
    return '';
  }
}

export function encryptSensitiveRecordFields<T extends Record<string, any>>(
  record: T
): T {
  const clone: Record<string, any> = { ...record };
  if (typeof clone.passportNumber === 'string' && clone.passportNumber) {
    clone.passportNumber = encryptField(clone.passportNumber);
  }
  if (typeof clone.nicNumber === 'string' && clone.nicNumber) {
    clone.nicNumber = encryptField(clone.nicNumber);
  }
  if (typeof clone.whatsappNumber === 'string' && clone.whatsappNumber) {
    clone.whatsappNumber = encryptField(clone.whatsappNumber);
  }
  return clone as T;
}

export function decryptSensitiveRecordFields<T extends Record<string, any>>(
  record: T
): T {
  if (!record || typeof record !== 'object') return record;
  const clone: Record<string, any> = { ...record };
  if (typeof clone.passportNumber === 'string' && clone.passportNumber) {
    clone.passportNumber = decryptField(clone.passportNumber);
  }
  if (typeof clone.nicNumber === 'string' && clone.nicNumber) {
    clone.nicNumber = decryptField(clone.nicNumber);
  }
  if (typeof clone.whatsappNumber === 'string' && clone.whatsappNumber) {
    clone.whatsappNumber = decryptField(clone.whatsappNumber);
  }
  return clone as T;
}
