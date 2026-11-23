import { NextRequest } from 'next/server';
import { getRealtimeVersion, subscribeToRealtime } from '@/lib/realtime';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  // Support lightweight JSON version poll OR live SSE stream
  if (req.nextUrl.searchParams.get('poll') === '1') {
    return Response.json(
      { version: getRealtimeVersion(), timestamp: new Date().toISOString() },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          Pragma: 'no-cache',
        },
      }
    );
  }

  const encoder = new TextEncoder();
  let cleanup: (() => void) | null = null;
  let keepAliveTimer: NodeJS.Timeout | null = null;

  const stream = new ReadableStream({
    start(controller) {
      const sendEvent = (data: unknown) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
        } catch {
          // Stream closed
        }
      };

      sendEvent({
        type: 'CONNECTED',
        version: getRealtimeVersion(),
        timestamp: new Date().toISOString(),
      });

      cleanup = subscribeToRealtime((event) => {
        sendEvent({ ...event, version: getRealtimeVersion() });
      });

      keepAliveTimer = setInterval(() => {
        sendEvent({ type: 'PING', version: getRealtimeVersion() });
      }, 20000);
    },
    cancel() {
      if (cleanup) cleanup();
      if (keepAliveTimer) clearInterval(keepAliveTimer);
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
