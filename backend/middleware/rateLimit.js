// Small in-memory, per-IP rate limiter. AI calls cost money, so every AI route goes through one.
// (With "trust proxy" set in server.js, req.ip is the real visitor IP on Render.)
const createRateLimiter = ({ windowMs = 60 * 1000, max = 10, message = "Too many requests. Please wait a minute and try again." } = {}) => {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip || "unknown";
    const recent = (hits.get(key) || []).filter((ts) => now - ts < windowMs);
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 5000) {
      for (const [k, list] of hits) {
        if (!list.some((ts) => now - ts < windowMs)) hits.delete(k);
      }
    }
    if (recent.length > max) return res.status(429).json({ success: false, message });
    next();
  };
};

module.exports = { createRateLimiter };
