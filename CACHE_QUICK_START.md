# Calendar Cache - Quick Start Guide

## TL;DR

The calendar cache system makes availability checks **40x faster** (2000ms → 50ms). Here's everything you need to know in 5 minutes.

## How It Works

```
User checks availability
    ↓
Check cache (50ms)
    ↓
Cache fresh? → Yes → Return busy times ✅ FAST
    ↓
    No → Fetch from Google API (2000ms) → Update cache → Return
```

## Key Files

```
src/lib/calendar-cache.ts                          # Cache utilities
src/app/api/crons/refresh-calendar-cache/route.ts  # Background refresh
src/lib/utils/google-calendar-utils.ts             # getBusyTimes() function
```

## Quick Setup (3 Steps)

### 1. Environment Variables

```bash
# Optional but recommended for production
CRON_SECRET=your-random-secret-here
```

### 2. Configure Cron Job

**Vercel** (Recommended):
```json
// vercel.json
{
  "crons": [{
    "path": "/api/crons/refresh-calendar-cache",
    "schedule": "*/10 * * * *"  // Every 10 minutes
  }]
}
```

**GitHub Actions**:
```yaml
# .github/workflows/cache-refresh.yml
on:
  schedule:
    - cron: '*/10 * * * *'
jobs:
  refresh:
    runs-on: ubuntu-latest
    steps:
      - run: curl -H "Authorization: Bearer ${{ secrets.CRON_SECRET }}" https://your-domain.com/api/crons/refresh-calendar-cache
```

### 3. Initial Cache Population

```bash
# Populate cache for all users
curl http://localhost:3000/api/crons/refresh-calendar-cache
```

## Usage Examples

### Get Busy Times (Cache-First)

```typescript
import { getBusyTimes } from '@/lib/utils/google-calendar-utils';

// Automatically uses cache if fresh, falls back to API if stale
const busyTimes = await getBusyTimes(
  userId,
  new Date('2025-01-16T09:00:00Z'),
  new Date('2025-01-16T17:00:00Z')
);

// Result: [{ start: Date, end: Date }, ...]
```

### Manual Cache Operations

```typescript
import {
  getCachedBusyTimes,
  writeCacheEvents,
  clearCredentialCache,
  isCacheFresh,
} from '@/lib/calendar-cache';

// Check if cache is fresh
const fresh = await isCacheFresh(credentialId, 'primary');

// Get cached busy times directly
const busyTimes = await getCachedBusyTimes(
  credentialId,
  'primary',
  startDate,
  endDate
);

// Write events to cache
await writeCacheEvents({
  credentialId: 1,
  externalId: 'primary',
  events: [
    {
      eventId: 'abc123',
      startTime: new Date('2025-01-16T10:00:00Z'),
      endTime: new Date('2025-01-16T11:00:00Z'),
      status: 'confirmed',
    },
  ],
  syncToken: 'token123',
  ttlMs: 10 * 60 * 1000, // 10 minutes
});

// Clear cache for a credential
await clearCredentialCache(credentialId);
```

### Manual Refresh

```bash
# Refresh cache for specific user
curl -X POST http://localhost:3000/api/crons/refresh-calendar-cache \
  -H "Content-Type: application/json" \
  -d '{"userId": 1}'

# Refresh cache for all users
curl http://localhost:3000/api/crons/refresh-calendar-cache
```

## Testing

### Performance Test

```bash
# First call (cache miss) - ~2000ms
time curl "http://localhost:3000/api/bookings?userId=1&date=2025-01-16"

# Second call (cache hit) - ~50ms ⚡
time curl "http://localhost:3000/api/bookings?userId=1&date=2025-01-16"
```

### Verify Cache

```sql
-- Count cached events
SELECT COUNT(*) FROM "CalendarCache";

-- View cache entries
SELECT * FROM "CalendarCache" ORDER BY "createdAt" DESC LIMIT 10;

-- Check freshness
SELECT
  COUNT(*) FILTER (WHERE "expiresAt" > NOW()) as fresh,
  COUNT(*) FILTER (WHERE "expiresAt" <= NOW()) as expired
FROM "CalendarCache";
```

### Monitor Cache Stats

```bash
curl http://localhost:3000/api/crons/refresh-calendar-cache | jq '.cacheStats'
```

Output:
```json
{
  "total": 100,
  "fresh": 90,
  "expired": 10,
  "hitRate": 0.9
}
```

**Target**: Hit rate >80%

## Configuration

### Cache TTL

Default: 10 minutes

Adjust in code:
```typescript
await writeCacheEvents({
  // ...
  ttlMs: 5 * 60 * 1000,  // 5 minutes (more frequent updates)
  // or
  ttlMs: 15 * 60 * 1000, // 15 minutes (less frequent updates)
});
```

### Cron Frequency

- **High traffic**: Every 5 minutes
- **Medium traffic**: Every 10 minutes (recommended)
- **Low traffic**: Every 15-20 minutes

## Monitoring

### What to Watch

1. **Cache Hit Rate**: Should be >80%
   ```bash
   curl /api/crons/refresh-calendar-cache | jq '.cacheStats.hitRate'
   ```

2. **Response Times**: Should be <100ms
   - Check application logs for `[Cache] Cache HIT` vs `[Cache] Cache MISS`

3. **API Usage**: Should drop 90%+
   - Check Google Cloud Console API metrics

### Logs

```
[Cache] Cache HIT for user 123                           # Good - fast path
[Cache] Cache MISS for user 456, fetching from API...   # Populating cache
[Cache] Cached 15 events for user 456                   # Cache updated
[Webhook Cache] Cached 3 events for user 789            # Real-time update
[Cache Refresh] Completed in 1234ms                     # Background refresh
```

## Troubleshooting

### Cache Not Working

**Problem**: Always seeing cache MISS

**Fix**:
```bash
# 1. Check cache entries exist
psql -c "SELECT COUNT(*) FROM \"CalendarCache\" WHERE \"expiresAt\" > NOW();"

# 2. Run cron job manually
curl http://localhost:3000/api/crons/refresh-calendar-cache

# 3. Check user has Google Calendar connected
psql -c "SELECT * FROM \"Credential\" WHERE type = 'google_calendar';"
```

### Still Slow

**Problem**: Response times still high

**Fix**:
```bash
# 1. Check cache hit rate
curl /api/crons/refresh-calendar-cache | jq '.cacheStats.hitRate'
# Should be >0.8

# 2. Increase cron frequency
# Change schedule to */5 * * * * (every 5 minutes)

# 3. Increase cache TTL
# Change ttlMs to 15 * 60 * 1000 (15 minutes)
```

### Google API Rate Limits

**Problem**: 429 Too Many Requests

**Fix**:
```bash
# 1. Check cache is being used
grep "Cache HIT" logs/app.log | wc -l  # Should be high
grep "Cache MISS" logs/app.log | wc -l # Should be low

# 2. Increase cache TTL
# 3. Reduce cron frequency
```

## API Reference

### Cache Functions

```typescript
// Check cache freshness
isCacheFresh(credentialId: number, externalId: string): Promise<boolean>

// Get cached events
getCachedEvents(credentialId, externalId, startTime, endTime): Promise<CachedEvent[]>

// Get busy times (convenience)
getCachedBusyTimes(credentialId, externalId, startTime, endTime): Promise<BusyTime[]>

// Write events to cache
writeCacheEvents(options: CacheWriteOptions): Promise<void>

// Delete event from cache
deleteCachedEvent(credentialId, externalId, eventId): Promise<void>

// Mark event as cancelled
markEventCancelled(credentialId, externalId, eventId): Promise<void>

// Clear cache for credential
clearCredentialCache(credentialId: number): Promise<void>

// Clear cache for calendar
clearCalendarCache(credentialId, externalId): Promise<void>

// Get sync token for incremental sync
getLatestSyncToken(credentialId, externalId): Promise<string | null>

// Remove expired entries
removeExpiredCache(): Promise<number>

// Get cache statistics
getCacheStats(): Promise<CacheStats>
```

### Google Calendar Integration

```typescript
// Get busy times with automatic caching
getBusyTimes(userId: number, startTime: Date, endTime: Date): Promise<BusyTime[]>
```

### Cron Endpoints

```bash
# Background refresh (all users)
GET /api/crons/refresh-calendar-cache
Header: Authorization: Bearer CRON_SECRET

# Manual refresh (specific user)
POST /api/crons/refresh-calendar-cache
Body: { "userId": 1 }
```

## Performance Metrics

### Before Cache
- Availability check: **~2000ms**
- Booking page load: **~3s**
- API calls: **1 per check**

### After Cache (Hit)
- Availability check: **~50ms** ⚡ (40x faster)
- Booking page load: **~500ms** ⚡
- API calls: **<10% of previous** ⚡

### Expected Results
- **Cache hit rate**: >80%
- **Response time**: <100ms
- **API reduction**: >90%

## Architecture

```
┌─────────────────────────────────────────┐
│  User Requests Availability             │
└──────────────┬──────────────────────────┘
               │
               ▼
       ┌──────────────┐
       │ getBusyTimes │
       └──────┬───────┘
              │
    ┌─────────┴─────────┐
    │                   │
    ▼                   ▼
┌─────────┐      ┌──────────────┐
│ Cache   │      │ Google API   │
│ (50ms)  │      │ (2000ms)     │
└────┬────┘      └──────┬───────┘
     │                  │
     │                  ├─ Update Cache
     │                  │
     └──────────┬───────┘
                │
                ▼
         ┌─────────────┐
         │ Return Data │
         └─────────────┘
```

## Best Practices

1. **Always use `getBusyTimes()`** instead of direct Google API calls
2. **Let cron job manage cache** - don't manually populate unless testing
3. **Monitor cache hit rate** - should be >80%
4. **Adjust TTL based on usage** - higher traffic = shorter TTL
5. **Check logs regularly** - watch for cache MISS patterns
6. **Use manual refresh for testing** - POST endpoint for specific users
7. **Clear cache on credential disconnect** - use `clearCredentialCache()`

## Common Patterns

### Availability Calculation
```typescript
// OLD (slow)
const events = await calendar.events.list({ /* ... */ }); // 2000ms

// NEW (fast)
const busyTimes = await getBusyTimes(userId, startTime, endTime); // 50ms
```

### Conflict Detection
```typescript
const busyTimes = await getBusyTimes(userId, bookingStart, bookingEnd);

const hasConflict = busyTimes.some(busy =>
  (bookingStart >= busy.start && bookingStart < busy.end) ||
  (bookingEnd > busy.start && bookingEnd <= busy.end)
);
```

### Cache Warming (Pre-populate)
```typescript
// Pre-populate cache for next 30 days
const startTime = new Date();
const endTime = new Date();
endTime.setDate(endTime.getDate() + 30);

await getBusyTimes(userId, startTime, endTime);
```

## Need More Details?

- **Full Documentation**: See `CALENDAR_CACHE.md`
- **Implementation Summary**: See `PHASE_1.2_SUMMARY.md`
- **Roadmap Context**: See `ROADMAP.md` Phase 1.2

---

**Quick Reference**: Save this file for day-to-day cache operations!
