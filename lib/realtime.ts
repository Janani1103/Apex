import { revalidatePath } from 'next/cache';

export interface RealtimeEvent {
  type:
    | 'WORKER_UPDATED'
    | 'JOB_UPDATED'
    | 'SETTINGS_UPDATED'
    | 'APPLICATION_CREATED'
    | 'EMPLOYER_REQUEST_CREATED'
    | 'CLIENT_TRACKING_UPDATED';
  timestamp: string;
  summary: string;
}

type Listener = (event: RealtimeEvent) => void;

declare global {
  // eslint-disable-next-line no-var
  var apexRealtimeListeners: Set<Listener> | undefined;
  // eslint-disable-next-line no-var
  var apexLastEventVersion: number | undefined;
}

const listeners: Set<Listener> = global.apexRealtimeListeners || new Set();
global.apexRealtimeListeners = listeners;

export function getRealtimeVersion(): number {
  return global.apexLastEventVersion || 1;
}

export function subscribeToRealtime(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function broadcastRealtimeUpdate(
  type: RealtimeEvent['type'],
  summary: string,
  pathsToRevalidate: string[] = [
    '/',
    '/jobs',
    '/employers',
    '/placed-candidates',
    '/help',
    '/portal/dashboard',
  ]
) {
  global.apexLastEventVersion = (global.apexLastEventVersion || 1) + 1;

  for (const p of pathsToRevalidate) {
    try {
      revalidatePath(p);
    } catch {
      // Safe fallback if called outside request context
    }
  }

  const event: RealtimeEvent = {
    type,
    timestamp: new Date().toISOString(),
    summary,
  };

  for (const listener of Array.from(listeners)) {
    try {
      listener(event);
    } catch {
      listeners.delete(listener);
    }
  }
}
