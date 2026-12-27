/**
 * Rate Limiting System
 *
 * Implements sliding window rate limiting for API requests.
 * Uses in-memory storage for simplicity (upgrade to Redis in production for distributed systems).
 *
 * Rate Limits:
 * - Authenticated users: 100 requests/minute
 * - API keys: 1000 requests/hour
 */

/**
 * Rate limit configuration
 */
export interface RateLimitConfig {
  windowMs: number; // Time window in milliseconds
  maxRequests: number; // Maximum requests allowed in the window
}

/**
 * Default rate limit configs
 */
export const RATE_LIMITS = {
  // Authenticated user session
  USER: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 100,
  },
  // API key authentication
  API_KEY: {
    windowMs: 60 * 60 * 1000, // 1 hour
    maxRequests: 1000,
  },
  // Public endpoints (no auth)
  PUBLIC: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 20,
  },
} as const;

/**
 * Request record for sliding window
 */
interface RequestRecord {
  count: number;
  resetAt: number; // Timestamp when the window resets
}

/**
 * In-memory store for rate limiting
 * Key format: `${identifier}:${window}`
 * In production, replace with Redis for distributed systems
 */
const requestStore = new Map<string, RequestRecord>();

/**
 * Clean up expired entries periodically (every 5 minutes)
 * Prevents memory leaks from accumulating old entries
 */
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of requestStore.entries()) {
    if (record.resetAt < now) {
      requestStore.delete(key);
    }
  }
}, 5 * 60 * 1000);

/**
 * Check if a request should be rate limited
 *
 * @param identifier - Unique identifier for the requester (userId, apiKeyId, IP, etc.)
 * @param config - Rate limit configuration
 * @returns Rate limit result with allowed status and metadata
 */
export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig = RATE_LIMITS.USER
): {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfter?: number;
} {
  const now = Date.now();
  const key = `${identifier}:${config.windowMs}`;

  // Get or create request record
  let record = requestStore.get(key);

  // Initialize or reset if window expired
  if (!record || record.resetAt < now) {
    record = {
      count: 0,
      resetAt: now + config.windowMs,
    };
    requestStore.set(key, record);
  }

  // Check if limit exceeded
  if (record.count >= config.maxRequests) {
    return {
      allowed: false,
      limit: config.maxRequests,
      remaining: 0,
      resetAt: record.resetAt,
      retryAfter: Math.ceil((record.resetAt - now) / 1000), // Seconds until reset
    };
  }

  // Increment request count
  record.count++;

  return {
    allowed: true,
    limit: config.maxRequests,
    remaining: config.maxRequests - record.count,
    resetAt: record.resetAt,
  };
}

/**
 * Rate limit middleware for Next.js API routes
 *
 * @param identifier - Unique identifier for the requester
 * @param config - Rate limit configuration
 * @returns Response headers and status
 */
export function rateLimitMiddleware(
  identifier: string,
  config: RateLimitConfig = RATE_LIMITS.USER
): {
  headers: Record<string, string>;
  rateLimited: boolean;
  retryAfter?: number;
} {
  const result = checkRateLimit(identifier, config);

  const headers: Record<string, string> = {
    'X-RateLimit-Limit': result.limit.toString(),
    'X-RateLimit-Remaining': result.remaining.toString(),
    'X-RateLimit-Reset': new Date(result.resetAt).toISOString(),
  };

  if (!result.allowed && result.retryAfter) {
    headers['Retry-After'] = result.retryAfter.toString();
  }

  return {
    headers,
    rateLimited: !result.allowed,
    retryAfter: result.retryAfter,
  };
}

/**
 * Get identifier from request
 * Priority: API Key > User ID > IP Address
 *
 * @param request - The incoming request
 * @param apiKeyId - Optional API key ID
 * @param userId - Optional user ID
 * @returns Unique identifier for rate limiting
 */
export function getIdentifier(
  request: Request,
  apiKeyId?: string,
  userId?: number
): string {
  if (apiKeyId) {
    return `api-key:${apiKeyId}`;
  }

  if (userId) {
    return `user:${userId}`;
  }

  // Fallback to IP address
  // Note: In production behind a proxy, use X-Forwarded-For header
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0] ||
    request.headers.get('x-real-ip') ||
    'unknown';

  return `ip:${ip}`;
}

/**
 * Create a rate-limited API response
 *
 * @param message - Error message
 * @param retryAfter - Seconds until reset
 * @returns Response object with 429 status
 */
export function createRateLimitResponse(
  message: string = 'Too many requests',
  retryAfter?: number
): Response {
  const headers = new Headers({
    'Content-Type': 'application/json',
  });

  if (retryAfter) {
    headers.set('Retry-After', retryAfter.toString());
  }

  return new Response(
    JSON.stringify({
      error: message,
      statusCode: 429,
      retryAfter,
    }),
    {
      status: 429,
      headers,
    }
  );
}
