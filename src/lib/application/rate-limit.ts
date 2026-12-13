interface RateBucket {
  count: number;
  resetAt: number;
}

const ipBuckets = new Map<string, RateBucket>();
const emailBuckets = new Map<string, RateBucket>();

const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_IP_REQUESTS = 10;
const MAX_EMAIL_REQUESTS = 3;

function checkBucket(
  map: Map<string, RateBucket>,
  key: string,
  limit: number
): boolean {
  const now = Date.now();
  const current = map.get(key);
  if (!current || now > current.resetAt) {
    map.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (current.count >= limit) {
    return false;
  }
  current.count += 1;
  return true;
}

export function checkSubmissionRateLimit(ip: string, email: string): boolean {
  const ipOk = checkBucket(ipBuckets, ip, MAX_IP_REQUESTS);
  const emailOk = checkBucket(emailBuckets, email.toLowerCase(), MAX_EMAIL_REQUESTS);
  return ipOk && emailOk;
}
