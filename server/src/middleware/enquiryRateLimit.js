export function createEnquiryRateLimiter({ max = 5, windowMs = 15 * 60 * 1000 } = {}) {
  const hits = new Map();

  function sweep(now) {
    for (const [key, entry] of hits) {
      if (entry.resetAt <= now) {
        hits.delete(key);
      }
    }
  }

  function middleware(req, res, next) {
    const now = Date.now();
    if (hits.size > 500) {
      sweep(now);
    }

    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }

    if (entry.count >= max) {
      const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.set('Retry-After', String(retryAfter));
      res.status(429).json({
        error: { message: 'Too many enquiry submissions. Please try again later.' },
      });
      return;
    }

    entry.count += 1;
    next();
  }

  middleware.reset = () => hits.clear();
  middleware.max = max;
  middleware.windowMs = windowMs;

  return middleware;
}

export const defaultEnquiryRateLimiter = createEnquiryRateLimiter({
  max: 5,
  windowMs: 15 * 60 * 1000,
});

export function resetEnquiryRateLimits() {
  defaultEnquiryRateLimiter.reset();
}
