import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getSessionFromRequest } from '@/lib/auth';
import {
  PRIVATE_UPLOADS_DIR,
  extractSafeFilenameFromUrl,
  inferMimeFromFilename,
  verifySignedFileAccess,
} from '@/lib/fileSecurity';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const safeName = extractSafeFilenameFromUrl(filename);
  if (!safeName) {
    return NextResponse.json({ error: 'Invalid file reference.' }, { status: 400 });
  }

  const expires = req.nextUrl.searchParams.get('expires');
  const sig = req.nextUrl.searchParams.get('sig');

  // Allow access ONLY via valid 5-minute HMAC-SHA256 signed URL OR active Admin session cookie
  const validSignature = verifySignedFileAccess(safeName, expires, sig);
  if (!validSignature) {
    const adminSession = await getSessionFromRequest(req);
    if (!adminSession) {
      return NextResponse.json(
        { error: 'Forbidden: Valid signed document token required.' },
        { status: 403 }
      );
    }
  }

  // Locate file in private storage (or legacy public/uploads fallback for older pre-seeded docs)
  const privatePath = path.join(PRIVATE_UPLOADS_DIR, safeName);
  const legacyPublicPath = path.join(process.cwd(), 'public', 'uploads', safeName);

  const resolvedPath = fs.existsSync(privatePath)
    ? privatePath
    : fs.existsSync(legacyPublicPath)
    ? legacyPublicPath
    : null;

  if (!resolvedPath) {
    return NextResponse.json({ error: 'Document not found.' }, { status: 404 });
  }

  const fileBuffer = fs.readFileSync(resolvedPath);
  const contentType = inferMimeFromFilename(safeName);

  return new NextResponse(fileBuffer, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Content-Disposition': `inline; filename="${safeName}"`,
      'Cache-Control': 'private, no-store, max-age=0',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
