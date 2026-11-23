import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, getClientIp } from '@/lib/auth';
import { stripMongoOperators } from '@/lib/sanitize';
import { WorkerUpsertSchema } from '@/lib/validations';
import { getAdminAllWorkers, createAdminWorker } from '@/lib/dataService';
import { broadcastRealtimeUpdate } from '@/lib/realtime';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const workers = await getAdminAllWorkers();
  return NextResponse.json({ workers });
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const rawBody = await req.json();
    const cleaned = stripMongoOperators(rawBody);
    const parsed = WorkerUpsertSchema.safeParse(cleaned);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed.' },
        { status: 400 }
      );
    }

    const created = await createAdminWorker(parsed.data, session, getClientIp(req));

    broadcastRealtimeUpdate(
      'WORKER_UPDATED',
      `New worker ${created.name} (${created.workerId}) added to registry`
    );

    return NextResponse.json({ success: true, worker: created });
  } catch (err) {
    console.error('Create worker error:', err);
    return NextResponse.json({ error: 'Failed to create worker.' }, { status: 500 });
  }
}
