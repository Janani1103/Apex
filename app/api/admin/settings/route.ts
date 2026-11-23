import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, getClientIp } from '@/lib/auth';
import { stripMongoOperators } from '@/lib/sanitize';
import { SiteSettingsUpdateSchema } from '@/lib/validations';
import { getSiteSettingsData, updateSiteSettingsData } from '@/lib/dataService';
import { broadcastRealtimeUpdate } from '@/lib/realtime';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const settings = await getSiteSettingsData();
  return NextResponse.json({ settings });
}

export async function PUT(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (session.role !== 'SUPER_ADMIN') {
    return NextResponse.json(
      { error: 'Forbidden: Only SUPER_ADMIN can update global site settings.' },
      { status: 403 }
    );
  }

  try {
    const rawBody = await req.json();
    const cleaned = stripMongoOperators(rawBody);
    const parsed = SiteSettingsUpdateSchema.safeParse(cleaned);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed.' },
        { status: 400 }
      );
    }

    const updated = await updateSiteSettingsData(
      parsed.data,
      session,
      getClientIp(req)
    );

    broadcastRealtimeUpdate(
      'SETTINGS_UPDATED',
      `Site settings updated (Office WhatsApp: ${updated.whatsappNumber})`
    );

    return NextResponse.json({ success: true, settings: updated });
  } catch (err) {
    console.error('Update settings error:', err);
    return NextResponse.json({ error: 'Failed to update settings.' }, { status: 500 });
  }
}
