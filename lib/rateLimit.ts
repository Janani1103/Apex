interface RateBucket {
  count: number;
  resetAt: number;
}

declare global {
  // eslint-disable-next-line no-var
  var rateLimitBuckets: Map<string, RateBucket> | undefined;
}

const buckets: Map<string, RateBucket> = global.rateLimitBuckets || new Map();
global.rateLimitBuckets = buckets;

let warnedRedisFallback = false;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Synchronous in-memory limiter (kept for backward compatibility & automatic fallback).
 */
export function checkRateLimit(
  key: string,
  maxAttempts = 5,
  windowMs = 15 * 60 * 1000
): RateLimitResult {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || now > existing.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, maxAttempts - 1),
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  if (existing.count >= maxAttempts) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  buckets.set(key, existing);

  return {
    allowed: true,
    remaining: Math.max(0, maxAttempts - existing.count),
    retryAfterSeconds: Math.ceil((existing.resetAt - now) / 1000),
  };
}

/**
 * Distributed Rate Limiter backed by Upstash Redis REST API when UPSTASH_REDIS_REST_URL
 * and UPSTASH_REDIS_REST_TOKEN are configured, with automatic fallback to in-memory limiting.
 */
export async function checkDistributedRateLimit(
  key: string,
  maxAttempts = 5,
  windowMs = 15 * 60 * 1000
): Promise<RateLimitResult> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (!redisUrl || !redisToken) {
    if (!warnedRedisFallback && process.env.NODE_ENV !== 'production') {
      warnedRedisFallback = true;
      console.info(
        '[APEX SECURITY] Upstash Redis env vars not set — using in-memory rate limiter fallback.'
      );
    }
    return checkRateLimit(key, maxAttempts, windowMs);
  }

  const namespacedKey = `apex:rl:${key}`;
  try {
    const res = await fetch(`${redisUrl.replace(/\/$/, '')}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${redisToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['INCR', namespacedKey],
        ['PTTL', namespacedKey],
      ]),
      cache: 'no-store',
    });

    if (!res.ok) {
      return checkRateLimit(key, maxAttempts, windowMs);
    }

    const pipeline = (await res.json()) as Array<{ result?: number }>;
    const count = Number(pipeline?.[0]?.result ?? 1);
    let pttl = Number(pipeline?.[1]?.result ?? -1);

    if (count === 1 || pttl < 0) {
      await fetch(`${redisUrl.replace(/\/$/, '')}/pexpire/${encodeURIComponent(namespacedKey)}/${windowMs}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${redisToken}` },
        cache: 'no-store',
      }).catch(() => {});
      pttl = windowMs;
    }

    const retryAfterSeconds = Math.max(1, Math.ceil(pttl / 1000));
    if (count > maxAttempts) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds,
      };
    }

    return {
      allowed: true,
      remaining: Math.max(0, maxAttempts - count),
      retryAfterSeconds,
    };
  } catch {
    return checkRateLimit(key, maxAttempts, windowMs);
  }
}

export async function clearRateLimitKey(key: string): Promise<void> {
  buckets.delete(key);
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (redisUrl && redisToken) {
    const namespacedKey = `apex:rl:${key}`;
    await fetch(`${redisUrl.replace(/\/$/, '')}/del/${encodeURIComponent(namespacedKey)}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${redisToken}` },
      cache: 'no-store',
    }).catch(() => {});
  }
}

export function isHoneypotTriggered(body: Record<string, any>): boolean {
  return Boolean(
    (typeof body._honeypot === 'string' && body._honeypot.trim().length > 0) ||
      (typeof body.website_url_trap === 'string' && body.website_url_trap.trim().length > 0)
  );
}
