# Redis Migration Plan for Rate Limiting

## Executive Summary

This document outlines the plan to migrate the BookMe rate limiting system from in-memory storage to Redis, enabling distributed rate limiting across multiple server instances in production environments.

**Status**: Ready for implementation
**Priority**: Medium (required before horizontal scaling)
**Estimated Effort**: 4-6 hours
**Dependencies**: Redis instance (Upstash, Redis Cloud, or self-hosted)

---

## Current State

**File**: `/src/lib/rate-limit.ts`

The current implementation uses an in-memory `Map` to store rate limit counters:

```typescript
const requestStore = new Map<string, RequestRecord>();
```

**Limitations:**
- ✅ Works perfectly for single-server deployments
- ❌ Each server instance has its own counter (not shared)
- ❌ Rate limits are bypassed when load balancer distributes requests
- ❌ Memory leaks possible with high traffic (mitigated by cleanup interval)
- ❌ Counters reset on server restart

---

## Target State

**Redis-backed rate limiting** with sliding window algorithm:
- ✅ Shared counters across all server instances
- ✅ Persistent rate limit state (survives restarts)
- ✅ Better memory management
- ✅ Built-in TTL (automatic cleanup)
- ✅ Atomic operations (thread-safe)

---

## Implementation Steps

### Step 1: Choose Redis Provider (30 minutes)

**Option A: Upstash Redis (Recommended for Vercel)**
- Serverless Redis (pay per request)
- Global edge network
- HTTP-based (works in serverless environments)
- Pricing: Free tier (10K requests/day)
- Setup: 5 minutes

**Option B: Redis Cloud**
- Traditional Redis
- More features (Pub/Sub, Streams)
- Pricing: Free tier (30MB)
- Setup: 10 minutes

**Option C: Self-hosted**
- Full control
- Requires infrastructure management
- Setup: 1-2 hours

**Recommendation:** Start with **Upstash** for ease of setup.

---

### Step 2: Install Dependencies (5 minutes)

```bash
npm install @upstash/redis ioredis
npm install --save-dev @types/ioredis
```

**Or** for traditional Redis:
```bash
npm install redis
npm install --save-dev @types/redis
```

---

### Step 3: Configure Environment Variables (5 minutes)

Add to `.env.local` and `.env.example`:

```bash
# Upstash Redis
UPSTASH_REDIS_REST_URL=https://your-instance.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-token-here

# Or for traditional Redis
REDIS_URL=redis://localhost:6379
```

---

### Step 4: Create Redis Client (30 minutes)

**File**: `/src/lib/redis.ts`

```typescript
/**
 * Redis Client Configuration
 * Supports both Upstash (serverless) and traditional Redis
 */

import { Redis } from '@upstash/redis';

let redis: Redis | null = null;

/**
 * Get Redis client instance (singleton)
 */
export function getRedisClient(): Redis {
  if (!redis) {
    if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
      throw new Error(
        'Redis configuration missing. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN'
      );
    }

    redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    });
  }

  return redis;
}

/**
 * Test Redis connection
 */
export async function testRedisConnection(): Promise<boolean> {
  try {
    const client = getRedisClient();
    await client.ping();
    return true;
  } catch (error) {
    console.error('Redis connection failed:', error);
    return false;
  }
}
```

**Alternative for traditional Redis:**

```typescript
import { createClient } from 'redis';

let redis: ReturnType<typeof createClient> | null = null;

export async function getRedisClient() {
  if (!redis) {
    redis = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
    });

    redis.on('error', (err) => console.error('Redis Client Error', err));
    await redis.connect();
  }

  return redis;
}
```

---

### Step 5: Update Rate Limiting Logic (2-3 hours)

**File**: `/src/lib/rate-limit.ts`

Replace the in-memory implementation:

```typescript
import { getRedisClient } from './redis';

/**
 * Check if a request should be rate limited using Redis
 */
export async function checkRateLimit(
  identifier: string,
  config: RateLimitConfig = RATE_LIMITS.USER
): Promise<{
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfter?: number;
}> {
  const redis = getRedisClient();
  const now = Date.now();
  const key = `ratelimit:${identifier}:${config.windowMs}`;
  const resetAt = now + config.windowMs;

  // Use Redis pipeline for atomic operations
  const pipeline = redis.pipeline();

  // Increment counter
  pipeline.incr(key);

  // Set expiry if key is new
  pipeline.pexpire(key, config.windowMs);

  // Get TTL
  pipeline.pttl(key);

  const results = await pipeline.exec();

  const count = results[0] as number;
  const ttl = results[2] as number;

  // Calculate actual reset time
  const actualResetAt = ttl > 0 ? now + ttl : resetAt;

  // Check if limit exceeded
  if (count > config.maxRequests) {
    return {
      allowed: false,
      limit: config.maxRequests,
      remaining: 0,
      resetAt: actualResetAt,
      retryAfter: Math.ceil(ttl / 1000), // Seconds until reset
    };
  }

  return {
    allowed: true,
    limit: config.maxRequests,
    remaining: config.maxRequests - count,
    resetAt: actualResetAt,
  };
}

/**
 * Middleware remains the same - just calls checkRateLimit
 */
export async function rateLimitMiddleware(
  identifier: string,
  config: RateLimitConfig = RATE_LIMITS.USER
): Promise<{
  headers: Record<string, string>;
  rateLimited: boolean;
  retryAfter?: number;
}> {
  const result = await checkRateLimit(identifier, config);

  const headers = {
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
```

**Benefits of this approach:**
- Uses Redis `INCR` (atomic increment)
- Automatic TTL with `PEXPIRE`
- No cleanup needed (Redis handles it)
- Thread-safe across multiple servers

---

### Step 6: Add Graceful Fallback (30 minutes)

Handle Redis failures gracefully:

```typescript
export async function checkRateLimitWithFallback(
  identifier: string,
  config: RateLimitConfig = RATE_LIMITS.USER
) {
  try {
    return await checkRateLimit(identifier, config);
  } catch (error) {
    console.error('Redis rate limit error, allowing request:', error);

    // Fallback: allow the request but log the error
    return {
      allowed: true,
      limit: config.maxRequests,
      remaining: config.maxRequests,
      resetAt: Date.now() + config.windowMs,
    };
  }
}
```

**Alternative:** Keep in-memory as fallback:

```typescript
let useRedis = true;

export async function checkRateLimit(identifier: string, config: RateLimitConfig) {
  if (useRedis) {
    try {
      return await checkRateLimitRedis(identifier, config);
    } catch (error) {
      console.error('Redis failed, falling back to in-memory:', error);
      useRedis = false; // Disable Redis for this instance
    }
  }

  return checkRateLimitInMemory(identifier, config);
}
```

---

### Step 7: Testing (1-2 hours)

**Unit Tests** (`/src/lib/__tests__/rate-limit.test.ts`):

```typescript
import { checkRateLimit, RATE_LIMITS } from '../rate-limit';
import { getRedisClient } from '../redis';

describe('Redis Rate Limiting', () => {
  beforeEach(async () => {
    // Clear test keys
    const redis = getRedisClient();
    await redis.flushdb();
  });

  it('should allow requests within limit', async () => {
    const result = await checkRateLimit('test-user', RATE_LIMITS.USER);
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(99); // 100 - 1
  });

  it('should block requests exceeding limit', async () => {
    // Make 100 requests
    for (let i = 0; i < 100; i++) {
      await checkRateLimit('test-user', RATE_LIMITS.USER);
    }

    // 101st request should be blocked
    const result = await checkRateLimit('test-user', RATE_LIMITS.USER);
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
  });

  it('should reset after window expires', async () => {
    // Use short window for testing
    const config = { windowMs: 1000, maxRequests: 5 };

    // Max out the limit
    for (let i = 0; i < 5; i++) {
      await checkRateLimit('test-user', config);
    }

    // Should be blocked
    let result = await checkRateLimit('test-user', config);
    expect(result.allowed).toBe(false);

    // Wait for window to expire
    await new Promise((resolve) => setTimeout(resolve, 1100));

    // Should be allowed again
    result = await checkRateLimit('test-user', config);
    expect(result.allowed).toBe(true);
  });

  it('should work across multiple instances', async () => {
    // Simulate different server instances using same Redis
    const identifier = 'test-user';

    // Request from instance 1
    await checkRateLimit(identifier, { windowMs: 60000, maxRequests: 10 });

    // Request from instance 2 (should see the same counter)
    const result = await checkRateLimit(identifier, { windowMs: 60000, maxRequests: 10 });

    expect(result.remaining).toBe(8); // 10 - 2 requests
  });
});
```

**Integration Tests:**

```bash
# Test with curl
curl -H "Authorization: Bearer your-api-key" http://localhost:3000/api/v2/event-types

# Check headers
curl -I -H "Authorization: Bearer your-api-key" http://localhost:3000/api/v2/event-types

# Expected headers:
# X-RateLimit-Limit: 1000
# X-RateLimit-Remaining: 999
# X-RateLimit-Reset: 2025-01-16T12:00:00.000Z
```

---

### Step 8: Monitoring & Observability (1 hour)

**Redis Health Check Endpoint:**

`/src/app/api/health/redis/route.ts`:

```typescript
import { NextResponse } from 'next/server';
import { testRedisConnection } from '@/lib/redis';

export async function GET() {
  const isConnected = await testRedisConnection();

  if (isConnected) {
    return NextResponse.json({
      status: 'healthy',
      redis: 'connected',
      timestamp: new Date().toISOString(),
    });
  }

  return NextResponse.json(
    {
      status: 'unhealthy',
      redis: 'disconnected',
      timestamp: new Date().toISOString(),
    },
    { status: 503 }
  );
}
```

**Redis Metrics Dashboard:**

Track key metrics:
- Total requests
- Rate limit hits
- Average response time
- Redis connection status

---

## Deployment Checklist

### Before Deployment:

- [ ] Sign up for Upstash (or alternative Redis provider)
- [ ] Create Redis instance
- [ ] Add environment variables to `.env.local`
- [ ] Test locally with Redis
- [ ] Run unit tests
- [ ] Verify rate limiting works correctly

### During Deployment:

- [ ] Add Redis environment variables to production (Vercel/hosting platform)
- [ ] Deploy changes
- [ ] Monitor Redis connection in logs
- [ ] Test rate limiting in production
- [ ] Monitor for errors in first 24 hours

### After Deployment:

- [ ] Verify distributed rate limiting works across instances
- [ ] Check Redis memory usage
- [ ] Set up alerts for Redis failures
- [ ] Document Redis configuration in SETUP.md

---

## Cost Estimates

### Upstash (Recommended):

- **Free Tier**: 10,000 requests/day (~300K/month)
- **Pay-as-you-go**: $0.20 per 100K requests
- **Pro**: $10/month for 1M requests + $0.20/100K overage

**For BookMe:**
- MVP/Small scale: Free tier sufficient
- 100K API calls/month: $0 (within free tier)
- 1M API calls/month: ~$2/month
- 10M API calls/month: ~$20/month

### Redis Cloud:

- **Free Tier**: 30MB storage
- **Paid**: Starts at $5/month for 100MB

### Self-hosted:

- **EC2 t3.micro**: ~$8/month
- **DigitalOcean Droplet**: ~$6/month
- Requires maintenance and monitoring

---

## Rollback Plan

If issues occur after deployment:

1. **Immediate rollback:**
   - Revert to previous commit
   - Remove Redis env variables
   - In-memory rate limiting will resume

2. **Partial rollback:**
   - Enable fallback mode (in-memory when Redis fails)
   - Investigate Redis issues
   - Fix and redeploy

3. **Data loss:**
   - Rate limit counters in Redis are ephemeral (OK to lose)
   - No user data affected

---

## Performance Comparison

| Metric | In-Memory | Redis (Upstash) | Redis (Self-hosted) |
|--------|-----------|-----------------|---------------------|
| Latency | ~2ms | ~5-10ms | ~3-5ms |
| Distributed | ❌ No | ✅ Yes | ✅ Yes |
| Persistent | ❌ No | ✅ Yes | ✅ Yes |
| Setup Time | 0 min | 5 min | 60+ min |
| Cost | $0 | $0-20/mo | $6-8/mo |
| Maintenance | None | None | High |

---

## Next Steps

1. **Week 1**: Set up Upstash account and test locally
2. **Week 2**: Implement Redis rate limiting with tests
3. **Week 3**: Deploy to staging and monitor
4. **Week 4**: Deploy to production with monitoring

**Priority after Phase 2 completion** - Not blocking for Phase 2 features.

---

## References

- [Upstash Redis Documentation](https://docs.upstash.com/redis)
- [Redis Rate Limiting Patterns](https://redis.io/commands/incr/#pattern-rate-limiter)
- [Sliding Window Rate Limiting](https://blog.cloudflare.com/counting-things-a-lot-of-different-things/)

---

**Last Updated**: 2025-01-16
**Status**: Ready for implementation
**Blocking**: No (Phase 2 can proceed without this)
