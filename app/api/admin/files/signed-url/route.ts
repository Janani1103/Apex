import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/auth';
import { createSignedFileUrl, extractSafeFilenameFromUrl } from '@/lib/fileSecurity';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const fileParam = req.nextUrl.searchParams.get('file') || '';
  const safeName = extractSafeFilenameFromUrl(fileParam);
  if (!safeName) {
    return NextResponse.json({ error: 'Missing or invalid file parameter.' }, { status: 400 });
  }

  const signedUrl = createSignedFileUrl(safeName, 300); // 5-minute expiry
  return NextResponse.json({
    success: true,
    signedUrl,
    expiresInSeconds: 300,
  });
}
