const store = new Map<string, { count: number; reset: number }>();

const WINDOW_MS = 60_000;
const MAX_REQ   = 20;

export function checkRateLimit(key: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const rec = store.get(key);

  if (!rec || now > rec.reset) {
    store.set(key, { count: 1, reset: now + WINDOW_MS });
    return { allowed: true, remaining: MAX_REQ - 1 };
  }

  if (rec.count >= MAX_REQ) {
    return { allowed: false, remaining: 0 };
  }

  rec.count += 1;
  return { allowed: true, remaining: MAX_REQ - rec.count };
}
