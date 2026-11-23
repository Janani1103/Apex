import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, getClientIp } from '@/lib/auth';
import { stripMongoOperators } from '@/lib/sanitize';
import { updateAdminWorker, deleteAdminWorker } from '@/lib/dataService';
import { broadcastRealtimeUpdate } from '@/lib/realtime';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const rawBody = await req.json();
    const cleaned = stripMongoOperators(rawBody);

    const updated = await updateAdminWorker(id, cleaned, session, getClientIp(req));
    if (!updated) {
      return NextResponse.json({ error: 'Worker not found.' }, { status: 404 });
    }

    broadcastRealtimeUpdate(
      'WORKER_UPDATED',
      `Worker ${updated.workerId} updated (Status: ${updated.availabilityStatus}, Visible: ${updated.visibleOnWebsite})`
    );

    return NextResponse.json({ success: true, worker: updated });
  } catch (err) {
    console.error('Update worker error:', err);
    return NextResponse.json({ error: 'Failed to update worker.' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (session.role !== 'SUPER_ADMIN') {
    return NextResponse.json(
      { error: 'Forbidden: Only SUPER_ADMIN can delete workers.' },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const deleted = await deleteAdminWorker(id, session, getClientIp(req));
  if (!deleted) {
    return NextResponse.json({ error: 'Worker not found.' }, { status: 404 });
  }

  broadcastRealtimeUpdate('WORKER_UPDATED', `Worker ${deleted.workerId} deleted`);
  return NextResponse.json({ success: true, deleted });
}
