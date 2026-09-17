// Optional server-side guard for the OpenX AI /api/chat endpoint.
// Integrate this middleware into the existing Express backend.

function normalizeMessage(value) {
  return String(value || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

export function createAiGuard({
  windowMs = 60_000,
  maxRequests = 20,
  cacheTtlMs = 5 * 60_000
} = {}) {
  const hits = new Map();
  const cache = new Map();

  return {
    middleware(req, res, next) {
      const now = Date.now();
      const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown';
      const bucket = hits.get(ip) || { startedAt: now, count: 0 };

      if (now - bucket.startedAt >= windowMs) {
        bucket.startedAt = now;
        bucket.count = 0;
      }
      bucket.count += 1;
      hits.set(ip, bucket);

      if (bucket.count > maxRequests) {
        return res.status(429).json({ error: 'Too many AI requests. Please try again shortly.' });
      }
      next();
    },

    getCached(message) {
      const key = normalizeMessage(message);
      const item = cache.get(key);
      if (!item) return null;
      if (Date.now() - item.at >= cacheTtlMs) {
        cache.delete(key);
        return null;
      }
      return item.reply;
    },

    setCached(message, reply) {
      const key = normalizeMessage(message);
      if (!key || !reply) return;
      cache.set(key, { at: Date.now(), reply });
    }
  };
}

// Example integration:
// const guard = createAiGuard({ maxRequests: 20 });
// app.post('/api/chat', guard.middleware, async (req, res) => {
//   const cached = guard.getCached(req.body?.message);
//   if (cached) return res.json({ reply: cached });
//
//   // existing Groq call here...
//   // guard.setCached(req.body.message, reply);
//   // res.json({ reply });
// });
