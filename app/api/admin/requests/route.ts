import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, getClientIp } from '@/lib/auth';
import { stripMongoOperators } from '@/lib/sanitize';
import {
  getAdminApplicationsAndRequests,
  convertApplicationToWorker,
  updateEmployerRequestStatus,
} from '@/lib/dataService';
import { broadcastRealtimeUpdate } from '@/lib/realtime';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const data = await getAdminApplicationsAndRequests();
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const rawBody = await req.json();
    const cleaned = stripMongoOperators(rawBody);

    if (cleaned.action === 'CONVERT_APPLICATION') {
      const worker = await convertApplicationToWorker(
        cleaned.applicationId,
        session,
        getClientIp(req)
      );
      if (!worker) {
        return NextResponse.json({ error: 'Application not found.' }, { status: 404 });
      }
      broadcastRealtimeUpdate(
        'WORKER_UPDATED',
        `Converted applicant ${worker.name} to Master Worker Registry (${worker.workerId})`
      );
      return NextResponse.json({ success: true, worker });
    }

    if (cleaned.action === 'UPDATE_EMPLOYER_REQUEST_STATUS') {
      const updated = await updateEmployerRequestStatus(
        cleaned.requestId,
        cleaned.status,
        session,
        getClientIp(req)
      );
      return NextResponse.json({ success: true, request: updated });
    }

    return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
  } catch (err) {
    console.error('Admin requests action error:', err);
    return NextResponse.json({ error: 'Operation failed.' }, { status: 500 });
  }
}
