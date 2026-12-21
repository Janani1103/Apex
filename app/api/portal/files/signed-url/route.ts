import { NextRequest, NextResponse } from 'next/server';
import { getClientSessionFromRequest } from '@/lib/auth';
import { connectToDatabase, ensureLocalStore } from '@/lib/mongodb';
import Worker from '@/models/Worker';
import VisaInquiry from '@/models/VisaInquiry';
import { createSignedFileUrl, extractSafeFilenameFromUrl } from '@/lib/fileSecurity';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await getClientSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const fileParam = req.nextUrl.searchParams.get('file') || '';
  const safeName = extractSafeFilenameFromUrl(fileParam);
  if (!safeName) {
    return NextResponse.json({ error: 'Missing or invalid file parameter.' }, { status: 400 });
  }

  // Strict zero-IDOR ownership verification: client may ONLY sign files attached to their own linked record
  const { mode } = await connectToDatabase();
  let record: any = null;
  if (mode === 'mongodb') {
    record =
      session.linkedRecordType === 'Worker'
        ? await Worker.findOne({ workerId: session.linkedRecordId }).lean()
        : await VisaInquiry.findOne({ inquiryId: session.linkedRecordId }).lean();
  } else {
    const store = ensureLocalStore();
    record =
      session.linkedRecordType === 'Worker'
        ? store.workers.find((w) => w.workerId === session.linkedRecordId)
        : store.visaInquiries.find((v) => v.inquiryId === session.linkedRecordId);
  }

  if (!record) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const allowedFiles = [
    extractSafeFilenameFromUrl(record.cvUrl || ''),
    extractSafeFilenameFromUrl(record.photoUrl || ''),
    extractSafeFilenameFromUrl(record.passportCopyUrl || ''),
  ].filter(Boolean);

  if (!allowedFiles.includes(safeName)) {
    return NextResponse.json(
      { error: 'Forbidden: Document does not belong to your profile.' },
      { status: 403 }
    );
  }

  const signedUrl = createSignedFileUrl(safeName, 300);
  return NextResponse.json({
    success: true,
    signedUrl,
    expiresInSeconds: 300,
  });
}
