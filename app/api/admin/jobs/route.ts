import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, getClientIp } from '@/lib/auth';
import { stripMongoOperators } from '@/lib/sanitize';
import { getAdminAllJobs, createAdminJob } from '@/lib/dataService';
import { broadcastRealtimeUpdate } from '@/lib/realtime';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const jobs = await getAdminAllJobs();
  return NextResponse.json({ jobs });
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const rawBody = await req.json();
    const cleaned = stripMongoOperators(rawBody);
    const created = await createAdminJob(cleaned, session, getClientIp(req));

    broadcastRealtimeUpdate(
      'JOB_UPDATED',
      `Job vacancy ${created.title} (${created.jobId}) published`
    );

    return NextResponse.json({ success: true, job: created });
  } catch (err) {
    console.error('Create job error:', err);
    return NextResponse.json({ error: 'Failed to create job.' }, { status: 500 });
  }
}
