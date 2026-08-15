import { RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS } from "./constants";

interface Bucket {
  hits: number;
  windowStart: number;
}

const buckets = new Map<string, Bucket>();
const MAX_KEYS = 2000;

/**
 * Sliding-window in-memory rate limiter keyed by IP.
 * Returns the number of remaining requests (or -1 when blocked).
 */
export function rateLimit(key: string, max = RATE_LIMIT_MAX): {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
} {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.windowStart + RATE_LIMIT_WINDOW_MS < now) {
    buckets.set(key, { hits: 1, windowStart: now });
    trim();
    return { allowed: true, remaining: max - 1, retryAfterMs: 0 };
  }
  bucket.hits++;
  if (bucket.hits > max) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterMs: bucket.windowStart + RATE_LIMIT_WINDOW_MS - now,
    };
  }
  return { allowed: true, remaining: max - bucket.hits, retryAfterMs: 0 };
}

function trim() {
  if (buckets.size <= MAX_KEYS) return;
  const now = Date.now();
  for (const [k, b] of buckets) {
    if (b.windowStart + RATE_LIMIT_WINDOW_MS < now) buckets.delete(k);
  }
  // still over -> drop oldest keys
  while (buckets.size > MAX_KEYS) {
    const oldest = buckets.keys().next().value;
    if (oldest === undefined) break;
    buckets.delete(oldest);
  }
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  const cf = req.headers.get("cf-connecting-ip");
  if (cf) return cf;
  return "local";
}