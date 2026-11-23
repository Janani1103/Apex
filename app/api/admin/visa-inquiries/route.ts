import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, getClientIp } from '@/lib/auth';
import { stripMongoOperators } from '@/lib/sanitize';
import {
  getAdminAllVisaInquiries,
  createAdminVisaInquiry,
} from '@/lib/dataService';
import { broadcastRealtimeUpdate } from '@/lib/realtime';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const visaInquiries = await getAdminAllVisaInquiries();
  return NextResponse.json({ visaInquiries });
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const rawBody = await req.json();
    const cleaned = stripMongoOperators(rawBody);
    const created = await createAdminVisaInquiry(
      cleaned,
      session,
      getClientIp(req)
    );

    broadcastRealtimeUpdate(
      'CLIENT_TRACKING_UPDATED',
      `New Visa Inquiry ${created.inquiryId} registered`
    );

    return NextResponse.json({ success: true, visaInquiry: created });
  } catch (err) {
    console.error('Create visa inquiry error:', err);
    return NextResponse.json(
      { error: 'Failed to create visa inquiry.' },
      { status: 500 }
    );
  }
}
