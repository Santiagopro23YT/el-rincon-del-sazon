const env = require("../config/env");
const AppError = require("../errors/AppError");

function getClientIp(req) {
  return String(req.ip || req.socket?.remoteAddress || "unknown").trim();
}

function normalizeEmail(body) {
  return typeof body?.correo === "string" ? body.correo.trim().toLowerCase() : "";
}

function pruneTimestamps(timestamps, cutoff) {
  let idx = 0;
  while (idx < timestamps.length && timestamps[idx] <= cutoff) {
    idx += 1;
  }
  return idx > 0 ? timestamps.slice(idx) : timestamps;
}

function createLoginRateLimiter({
  maxAttempts = env.loginRateLimit.maxAttempts,
  windowMs = env.loginRateLimit.windowMs,
  nowProvider = () => Date.now(),
} = {}) {
  const attemptsByAccount = new Map();
  const attemptsByIp = new Map();
  const ipMaxAttempts = Math.max(maxAttempts * 3, maxAttempts + 5);

  function getActiveAttempts(store, key, now) {
    const cutoff = now - windowMs;
    const current = pruneTimestamps(store.get(key) || [], cutoff);
    if (current.length === 0) {
      store.delete(key);
    } else {
      store.set(key, current);
    }
    return current;
  }

  function recordFailure(store, key, now) {
    const active = getActiveAttempts(store, key, now);
    active.push(now);
    store.set(key, active);
  }

  return function loginRateLimiter(req, res, next) {
    const now = nowProvider();
    const ip = getClientIp(req);
    const email = normalizeEmail(req.body);
    const accountKey = email ? `${ip}|${email}` : null;

    const ipAttempts = getActiveAttempts(attemptsByIp, ip, now);
    const accountAttempts = accountKey ? getActiveAttempts(attemptsByAccount, accountKey, now) : [];

    const ipBlocked = ipAttempts.length >= ipMaxAttempts;
    const accountBlocked = accountKey && accountAttempts.length >= maxAttempts;

    if (accountBlocked || ipBlocked) {
      const oldest = accountBlocked ? accountAttempts[0] : ipAttempts[0];
      const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      const retryMinutes = Math.max(1, Math.ceil(retryAfterSec / 60));

      res.set("Retry-After", String(retryAfterSec));
      res.set("X-RateLimit-Limit", String(maxAttempts));
      res.set("X-RateLimit-Remaining", "0");

      return next(
        AppError.tooManyRequests(
          `Demasiados intentos fallidos de inicio de sesión. Intente nuevamente en ${retryMinutes} ${
            retryMinutes === 1 ? "minuto" : "minutos"
          }.`,
          { retryAfterSeconds: retryAfterSec }
        )
      );
    }

    res.set("X-RateLimit-Limit", String(maxAttempts));
    res.set(
      "X-RateLimit-Remaining",
      String(Math.max(0, maxAttempts - accountAttempts.length))
    );

    res.on("finish", () => {
      const finishedAt = nowProvider();
      if (res.statusCode === 200) {
        if (accountKey) attemptsByAccount.delete(accountKey);
      } else if (res.statusCode === 401) {
        recordFailure(attemptsByIp, ip, finishedAt);
        if (accountKey) recordFailure(attemptsByAccount, accountKey, finishedAt);
      }
    });

    return next();
  };
}

module.exports = { createLoginRateLimiter };
