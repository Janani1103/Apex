import crypto from 'crypto';
import path from 'path';

let warnedFileSecret = false;

function getFileSigningSecret(): string {
  const secret = process.env.FILE_SIGNING_SECRET?.trim();
  if (secret) return secret;

  if (process.env.NODE_ENV === 'production') {
    if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
    throw new Error('CRITICAL SECURITY ERROR: FILE_SIGNING_SECRET must be set in production.');
  }

  if (!warnedFileSecret) {
    warnedFileSecret = true;
    console.warn(
      '[APEX SECURITY] FILE_SIGNING_SECRET not set — using local development signing key.'
    );
  }
  return process.env.JWT_SECRET || 'apex-world-dev-file-signing-secret-2026';
}

export const PRIVATE_UPLOADS_DIR = path.join(process.cwd(), 'data', 'private-uploads');

/**
 * Inspects true binary magic-byte headers to reject disguised executables/malware.
 */
export function verifyFileMagicBytes(buffer: Buffer, declaredMime: string): boolean {
  if (!buffer || buffer.length < 12) return false;

  switch (declaredMime) {
    case 'application/pdf':
      // %PDF -> 25 50 44 46
      return (
        buffer[0] === 0x25 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x44 &&
        buffer[3] === 0x46
      );

    case 'image/jpeg':
      // FF D8 FF
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;

    case 'image/png':
      // 89 50 4E 47 0D 0A 1A 0A
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      );

    case 'image/webp':
      // RIFF (52 49 46 46) at 0..3 and WEBP (57 45 42 50) at 8..11
      return (
        buffer[0] === 0x52 &&
        buffer[1] === 0x49 &&
        buffer[2] === 0x46 &&
        buffer[3] === 0x46 &&
        buffer[8] === 0x57 &&
        buffer[9] === 0x45 &&
        buffer[10] === 0x42 &&
        buffer[11] === 0x50
      );

    default:
      return false;
  }
}

export function extractSafeFilenameFromUrl(fileUrlOrName: string): string {
  const raw = decodeURIComponent((fileUrlOrName || '').split('?')[0]);
  const base = path.basename(raw);
  return base.replace(/[^a-zA-Z0-9._-]/g, '');
}

export function inferMimeFromFilename(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'application/octet-stream';
}

/**
 * Generates an expiring (default 5 minutes) HMAC-SHA256 signed URL for private documents.
 */
export function createSignedFileUrl(filenameOrUrl: string, ttlSeconds = 300): string {
  const safeName = extractSafeFilenameFromUrl(filenameOrUrl);
  if (!safeName) return '';
  const expires = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = `${safeName}:${expires}`;
  const sig = crypto
    .createHmac('sha256', getFileSigningSecret())
    .update(payload)
    .digest('hex');

  return `/api/files/${encodeURIComponent(safeName)}?expires=${expires}&sig=${sig}`;
}

export function verifySignedFileAccess(
  filename: string,
  expiresStr?: string | null,
  sig?: string | null
): boolean {
  const safeName = extractSafeFilenameFromUrl(filename);
  if (!safeName || !expiresStr || !sig) return false;

  const expires = Number(expiresStr);
  if (!Number.isFinite(expires) || Math.floor(Date.now() / 1000) > expires) {
    return false;
  }

  const expected = crypto
    .createHmac('sha256', getFileSigningSecret())
    .update(`${safeName}:${expires}`)
    .digest('hex');

  if (expected.length !== sig.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
}
