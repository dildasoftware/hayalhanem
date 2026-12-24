/**
 * @module middleware/rateLimiter
 * Simple in-memory, IP-based rate limiter.
 * Uses a sliding-window approach with automatic cleanup of stale entries.
 */

import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

/** Entry tracking requests from a single IP */
interface RateLimitEntry {
  /** Number of requests in the current window */
  count: number;
  /** Timestamp (ms) when the window started */
  windowStart: number;
}

/** In-memory store keyed by IP address */
const store = new Map<string, RateLimitEntry>();

/** Cleanup interval handle — cleans stale entries every 60 s */
let cleanupInterval: ReturnType<typeof setInterval> | null = null;

/**
 * Starts the periodic cleanup timer (if not already running).
 * Removes entries whose window has expired.
 * @param windowMs - window duration in milliseconds
 */
function ensureCleanup(windowMs: number): void {
  if (cleanupInterval) return;
  cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store.entries()) {
      if (now - entry.windowStart > windowMs) {
        store.delete(key);
      }
    }
  }, 60_000);
  // Allow the Node process to exit even if the timer is running
  if (cleanupInterval.unref) {
    cleanupInterval.unref();
  }
}

/** Options for creating a rate limiter */
export interface RateLimiterOptions {
  /** Time window in milliseconds (default: 15 minutes) */
  windowMs?: number;
  /** Maximum requests allowed in the window (default: 100) */
  max?: number;
  /** Optional message returned when rate limit is exceeded */
  message?: string;
}

/**
 * Creates an Express middleware that enforces per-IP rate limits.
 *
 * @param options - rate limiter configuration
 * @returns Express middleware function
 *
 * @example
 * ```ts
 * router.post('/login', createRateLimiter({ windowMs: 60_000, max: 10 }), handler);
 * ```
 */
export function createRateLimiter(
  options: RateLimiterOptions = {},
): (req: Request, res: Response, next: NextFunction) => void {
  const {
    windowMs = 15 * 60 * 1000, // 15 minutes
    max = 100,
    message = 'Çok fazla istek gönderildi. Lütfen daha sonra tekrar deneyin.',
  } = options;

  ensureCleanup(windowMs);

  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const ip = req.ip ?? req.socket.remoteAddress ?? 'unknown';
      const now = Date.now();

      const entry = store.get(ip);

      if (!entry || now - entry.windowStart > windowMs) {
        // New window
        store.set(ip, { count: 1, windowStart: now });
        setRateLimitHeaders(res, max, max - 1, windowMs);
        next();
        return;
      }

      entry.count += 1;

      if (entry.count > max) {
        const retryAfterMs = windowMs - (now - entry.windowStart);
        const retryAfterSec = Math.ceil(retryAfterMs / 1000);

        logger.warn('Rate limit exceeded', { ip, count: entry.count, max });

        res.set('Retry-After', String(retryAfterSec));
        setRateLimitHeaders(res, max, 0, retryAfterMs);

        res.status(429).json({
          success: false,
          error: message,
        });
        return;
      }

      const remaining = max - entry.count;
      const resetMs = windowMs - (now - entry.windowStart);
      setRateLimitHeaders(res, max, remaining, resetMs);

      next();
    } catch (err) {
      logger.error('Rate limiter error', err);
      // On internal error, let the request through rather than blocking
      next();
    }
  };
}

/**
 * Sets standard rate-limit response headers.
 * @param res - Express response
 * @param limit - max requests per window
 * @param remaining - remaining requests in current window
 * @param resetMs - milliseconds until the window resets
 */
function setRateLimitHeaders(
  res: Response,
  limit: number,
  remaining: number,
  resetMs: number,
): void {
  res.set('X-RateLimit-Limit', String(limit));
  res.set('X-RateLimit-Remaining', String(Math.max(0, remaining)));
  res.set('X-RateLimit-Reset', String(Math.ceil(resetMs / 1000)));
}

/**
 * Pre-built rate limiter for auth endpoints (stricter: 10 req / min).
 */
export const authRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 10,
  message: 'Çok fazla giriş denemesi. Lütfen 1 dakika sonra tekrar deneyin.',
});

/**
 * Pre-built rate limiter for general API endpoints (100 req / 15 min).
 */
export const apiRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 100,
});
