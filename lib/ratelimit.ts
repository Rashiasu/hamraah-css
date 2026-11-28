// Small in-memory limiter for the pilot. Each server instance keeps its own count,
// so it is a brake on abuse, not an exact quota.
const hits = new Map<string, { count: number; reset: number }>();

export function allow(key: string, limit = 30, windowMs = 60 * 60 * 1000): boolean {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.reset < now) {
    hits.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  entry.count++;
  return entry.count <= limit;
}

export function clientKey(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}
