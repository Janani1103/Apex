import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, getClientIp } from '@/lib/auth';
import { stripMongoOperators } from '@/lib/sanitize';
import { updateAdminJob, deleteAdminJob } from '@/lib/dataService';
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

    const updated = await updateAdminJob(id, cleaned, session, getClientIp(req));
    if (!updated) {
      return NextResponse.json({ error: 'Job not found.' }, { status: 404 });
    }

    broadcastRealtimeUpdate(
      'JOB_UPDATED',
      `Job ${updated.jobId} status changed to ${updated.status}`
    );

    return NextResponse.json({ success: true, job: updated });
  } catch (err) {
    console.error('Update job error:', err);
    return NextResponse.json({ error: 'Failed to update job.' }, { status: 500 });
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
      { error: 'Forbidden: Only SUPER_ADMIN can delete job vacancies.' },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const deleted = await deleteAdminJob(id, session, getClientIp(req));
  if (!deleted) {
    return NextResponse.json({ error: 'Job not found.' }, { status: 404 });
  }

  broadcastRealtimeUpdate('JOB_UPDATED', `Job ${deleted.jobId} deleted`);
  return NextResponse.json({ success: true, deleted });
}
