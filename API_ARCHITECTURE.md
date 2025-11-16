# API Architecture Enhancement - Phase 1.4

## Overview

BookMe now features a **dual API strategy** that provides:
1. **tRPC** - Type-safe internal API for the web application
2. **REST API v2** - Public API for external developers and integrations

This architecture enables mobile app development, third-party integrations, and provides a better developer experience for the web application.

## Table of Contents

- [tRPC (Internal API)](#trpc-internal-api)
- [REST API v2 (Public API)](#rest-api-v2-public-api)
- [API Key Management](#api-key-management)
- [Rate Limiting](#rate-limiting)
- [Security](#security)
- [Usage Examples](#usage-examples)
- [Migration Guide](#migration-guide)

---

## tRPC (Internal API)

tRPC provides end-to-end type safety for internal web application development.

### Architecture

```
/src/server/
├── trpc.ts                    # tRPC configuration and context
└── routers/
    ├── _app.ts                # Root router (combines all routers)
    ├── viewer/                # Authenticated routes
    │   ├── _router.ts         # Viewer router (combines feature routers)
    │   ├── event-types.ts     # Event type operations
    │   ├── bookings.ts        # Booking operations
    │   ├── availability.ts    # Availability operations
    │   └── webhooks.ts        # Webhook operations
    └── public/                # Public routes
        └── _router.ts         # Public router (booking creation, etc.)
```

### Key Features

- **Type Safety**: Full TypeScript type inference from server to client
- **No Code Generation**: Types are automatically inferred
- **React Query Integration**: Built-in caching and state management
- **Session-Based Auth**: Uses NextAuth.js sessions
- **Error Formatting**: Zod validation errors formatted automatically

### Usage in React Components

```typescript
'use client';

import { trpc } from '@/lib/trpc/client';

export function EventTypesList() {
  // Fully typed query with React Query
  const { data, isLoading, error } = trpc.viewer.eventTypes.list.useQuery();

  // Fully typed mutation
  const createMutation = trpc.viewer.eventTypes.create.useMutation({
    onSuccess: () => {
      // Invalidate and refetch
      trpc.useContext().viewer.eventTypes.list.invalidate();
    },
  });

  const handleCreate = () => {
    createMutation.mutate({
      title: 'New Event',
      slug: 'new-event',
      duration: 30,
      // TypeScript knows all valid fields!
    });
  };

  // ...
}
```

### Available Procedures

#### Viewer (Authenticated)

**Event Types:**
- `viewer.eventTypes.list` - List all event types
- `viewer.eventTypes.get({ id })` - Get event type by ID
- `viewer.eventTypes.create(data)` - Create event type
- `viewer.eventTypes.update({ id, data })` - Update event type
- `viewer.eventTypes.delete({ id })` - Delete event type

**Bookings:**
- `viewer.bookings.list({ status? })` - List bookings with optional filter
- `viewer.bookings.get({ id })` - Get booking by ID
- `viewer.bookings.cancel({ id })` - Cancel booking
- `viewer.bookings.stats` - Get booking statistics

**Availability:**
- `viewer.availability.list` - List availability schedules
- `viewer.availability.get({ id })` - Get specific schedule
- `viewer.availability.getPrimary` - Get primary/default schedule
- `viewer.availability.create(data)` - Create schedule
- `viewer.availability.update({ id, data })` - Update schedule
- `viewer.availability.delete({ id })` - Delete schedule

**Webhooks:**
- `viewer.webhooks.list` - List webhook triggers
- `viewer.webhooks.get({ id })` - Get webhook by ID
- `viewer.webhooks.create(data)` - Create webhook
- `viewer.webhooks.update({ id, data })` - Update webhook
- `viewer.webhooks.delete({ id })` - Delete webhook
- `viewer.webhooks.test({ id })` - Test webhook

#### Public (No Authentication)

- `public.getEventType({ username, slug })` - Get public event type
- `public.getAvailableSlots({ eventTypeId, ... })` - Get available time slots
- `public.createBooking(data)` - Create booking (public booking page)

### Setup

1. **Wrap your app with TRPCProvider:**

```typescript
// app/layout.tsx
import { TRPCProvider } from '@/lib/trpc/Provider';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <TRPCProvider>{children}</TRPCProvider>
      </body>
    </html>
  );
}
```

2. **Use tRPC hooks in your components:**

The `trpc` object provides fully typed hooks for all procedures.

---

## REST API v2 (Public API)

A RESTful HTTP/JSON API for external developers, mobile apps, and integrations.

### Base URL

```
Production: https://yourdomain.com/api/v2
Development: http://localhost:3000/api/v2
```

### Authentication

All REST API v2 endpoints require API key authentication.

**Authorization Header:**
```
Authorization: Bearer bm_live_xxxxxxxxxxxxx
```

**Alternative Header:**
```
X-API-Key: bm_live_xxxxxxxxxxxxx
```

### Available Endpoints

#### Event Types

```
GET    /api/v2/event-types         # List event types
POST   /api/v2/event-types         # Create event type
GET    /api/v2/event-types/:id     # Get event type
PATCH  /api/v2/event-types/:id     # Update event type
DELETE /api/v2/event-types/:id     # Delete event type
```

#### Users

```
GET    /api/v2/users/me            # Get current user
PATCH  /api/v2/users/me            # Update user profile
```

#### Documentation

```
GET    /api/v2/docs                # OpenAPI/Swagger specification
```

### Example Request

```bash
curl -X GET https://yourdomain.com/api/v2/event-types \
  -H "Authorization: Bearer bm_live_xxxxxxxxxxxxx"
```

### Response Format

**Success Response:**
```json
{
  "data": { /* your data */ },
  "meta": {
    "total": 10,
    "page": 1,
    "limit": 20
  }
}
```

**Error Response:**
```json
{
  "error": "Validation failed",
  "statusCode": 422,
  "details": {
    "title": "Title is required"
  }
}
```

### Rate Limits

| Type | Limit | Window |
|------|-------|--------|
| API Keys | 1,000 requests | 1 hour |
| Authenticated Users | 100 requests | 1 minute |
| Public Endpoints | 20 requests | 1 minute |

**Rate Limit Headers:**
```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 995
X-RateLimit-Reset: 2025-11-16T10:00:00Z
Retry-After: 3600 (when rate limited)
```

---

## API Key Management

### Scopes

API keys support granular permissions:

```typescript
const API_KEY_SCOPES = {
  // Bookings
  BOOKINGS_READ: 'bookings:read',
  BOOKINGS_WRITE: 'bookings:write',

  // Event Types
  EVENT_TYPES_READ: 'event-types:read',
  EVENT_TYPES_WRITE: 'event-types:write',

  // Availability
  AVAILABILITY_READ: 'availability:read',
  AVAILABILITY_WRITE: 'availability:write',

  // Webhooks
  WEBHOOKS_READ: 'webhooks:read',
  WEBHOOKS_WRITE: 'webhooks:write',

  // Users
  USERS_READ: 'users:read',
  USERS_WRITE: 'users:write',

  // Admin (full access)
  ADMIN: 'admin',
};
```

### Database Schema

```prisma
model ApiKey {
  id         String    @id @default(cuid())
  name       String
  hashedKey  String    @unique
  userId     Int?
  user       User?     @relation(fields: [userId], references: [id], onDelete: Cascade)
  teamId     Int?
  team       Team?     @relation(fields: [teamId], references: [id], onDelete: Cascade)
  scopes     String[] // Scoped permissions
  expiresAt  DateTime?
  lastUsedAt DateTime?
  createdAt  DateTime  @default(now())

  @@index([hashedKey])
  @@index([userId])
  @@index([teamId])
}
```

### Creating API Keys

**Via UI:**
Navigate to `/hub/api-keys` to manage API keys:
- Create new keys with specific scopes
- View existing keys and usage
- Revoke keys
- See last used timestamp

**Programmatically:**
```typescript
import { createApiKey, API_KEY_SCOPES } from '@/lib/api-key';

const { apiKey, rawKey } = await createApiKey({
  name: 'Mobile App Key',
  userId: 123,
  scopes: [
    API_KEY_SCOPES.BOOKINGS_READ,
    API_KEY_SCOPES.BOOKINGS_WRITE,
    API_KEY_SCOPES.EVENT_TYPES_READ,
  ],
  expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
});

// Save rawKey immediately - it won't be accessible again!
console.log('API Key:', rawKey); // bm_live_xxxxxxxxxxxxx
```

### Security Features

1. **Hashing**: API keys are hashed with SHA-256 before storage
2. **Single Display**: Raw keys shown only once during creation
3. **Expiration**: Optional expiration dates
4. **Last Used Tracking**: Monitor key activity
5. **Scoped Permissions**: Principle of least privilege
6. **Easy Revocation**: Delete keys instantly

---

## Rate Limiting

### Implementation

Rate limiting uses a sliding window algorithm with in-memory storage (upgrade to Redis for production):

```typescript
import { checkRateLimit, RATE_LIMITS } from '@/lib/rate-limit';

// Check rate limit for a user
const result = checkRateLimit('user:123', RATE_LIMITS.USER);

if (!result.allowed) {
  // Rate limited
  console.log(`Try again in ${result.retryAfter} seconds`);
}
```

### Configuration

```typescript
export const RATE_LIMITS = {
  USER: {
    windowMs: 60 * 1000,        // 1 minute
    maxRequests: 100,
  },
  API_KEY: {
    windowMs: 60 * 60 * 1000,   // 1 hour
    maxRequests: 1000,
  },
  PUBLIC: {
    windowMs: 60 * 1000,        // 1 minute
    maxRequests: 20,
  },
};
```

### Production Recommendations

For distributed systems, replace in-memory storage with Redis:

```typescript
// Pseudocode for Redis implementation
import { Redis } from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

export async function checkRateLimit(identifier: string, config: RateLimitConfig) {
  const key = `ratelimit:${identifier}`;
  const current = await redis.incr(key);

  if (current === 1) {
    await redis.expire(key, Math.ceil(config.windowMs / 1000));
  }

  return {
    allowed: current <= config.maxRequests,
    limit: config.maxRequests,
    remaining: Math.max(0, config.maxRequests - current),
  };
}
```

---

## Security

### API Key Security

1. **Hashing**: Keys hashed with SHA-256 (irreversible)
2. **Single Display**: Raw keys shown only once
3. **Secure Transmission**: Always use HTTPS in production
4. **Environment Variables**: Never commit keys to git

### Best Practices

**For API Key Users:**
- Store keys in environment variables
- Never expose keys in client-side code
- Rotate keys periodically
- Use minimum required scopes
- Set expiration dates
- Monitor usage via last used timestamp

**For BookMe Admins:**
- Enable HTTPS in production
- Monitor failed auth attempts
- Set up alerts for unusual API activity
- Regularly audit API key usage
- Implement IP whitelisting if needed

### Example .env

```bash
# Development
BOOKME_API_KEY=bm_test_xxxxxxxxxxxxx

# Production
BOOKME_API_KEY=bm_live_xxxxxxxxxxxxx
```

---

## Usage Examples

### tRPC in React Components

```typescript
'use client';

import { trpc } from '@/lib/trpc/client';

export function BookingsList() {
  // List upcoming bookings
  const { data: bookings } = trpc.viewer.bookings.list.useQuery({
    status: 'upcoming',
  });

  // Cancel booking mutation
  const cancelMutation = trpc.viewer.bookings.cancel.useMutation({
    onSuccess: () => {
      trpc.useContext().viewer.bookings.list.invalidate();
    },
  });

  return (
    <div>
      {bookings?.map((booking) => (
        <div key={booking.id}>
          <h3>{booking.eventType.title}</h3>
          <button onClick={() => cancelMutation.mutate({ id: booking.id })}>
            Cancel
          </button>
        </div>
      ))}
    </div>
  );
}
```

### REST API in Mobile App

```typescript
// Mobile app (React Native)
class BookMeClient {
  private apiKey: string;
  private baseURL = 'https://yourdomain.com/api/v2';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async getEventTypes() {
    const response = await fetch(`${this.baseURL}/event-types`, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
      },
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const { data } = await response.json();
    return data;
  }

  async createEventType(data: any) {
    const response = await fetch(`${this.baseURL}/event-types`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error);
    }

    const { data: eventType } = await response.json();
    return eventType;
  }
}

// Usage
const client = new BookMeClient(process.env.BOOKME_API_KEY);
const eventTypes = await client.getEventTypes();
```

### REST API in Python

```python
import requests
import os

class BookMeClient:
    def __init__(self, api_key):
        self.api_key = api_key
        self.base_url = "https://yourdomain.com/api/v2"
        self.headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }

    def get_event_types(self):
        response = requests.get(
            f"{self.base_url}/event-types",
            headers=self.headers
        )
        response.raise_for_status()
        return response.json()["data"]

    def create_booking(self, data):
        response = requests.post(
            f"{self.base_url}/bookings",
            headers=self.headers,
            json=data
        )
        response.raise_for_status()
        return response.json()["data"]

# Usage
client = BookMeClient(os.getenv("BOOKME_API_KEY"))
event_types = client.get_event_types()
```

---

## Migration Guide

### From Old Route Handlers to tRPC

**Before (Next.js Route Handler):**
```typescript
// app/api/event-types/route.ts
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  const eventType = await prisma.eventType.findUnique({
    where: { id: Number(id) },
  });

  return NextResponse.json(eventType);
}
```

**After (tRPC):**
```typescript
// server/routers/viewer/event-types.ts
export const eventTypesRouter = router({
  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      return await prisma.eventType.findFirst({
        where: {
          id: input.id,
          userId: ctx.user.id, // Automatic auth check!
        },
      });
    }),
});
```

**Client Usage:**
```typescript
// Before
const response = await fetch(`/api/event-types?id=123`);
const eventType = await response.json();

// After (fully typed!)
const eventType = await trpc.viewer.eventTypes.get.query({ id: 123 });
```

### Backward Compatibility

Old route handlers at `/api/event-types`, `/api/bookings`, etc. remain functional. New development should use:
- **tRPC** for internal web app features
- **REST API v2** for external integrations

---

## API Documentation

### OpenAPI Specification

Visit `/api/v2/docs` for the complete OpenAPI 3.0 specification.

### Interactive Documentation

For interactive API documentation, use tools like:
- **Swagger UI**: Point to `/api/v2/docs`
- **Postman**: Import the OpenAPI spec
- **Insomnia**: Import the OpenAPI spec

---

## Future Enhancements

### Planned Features

1. **OAuth 2.0 Platform**: Third-party apps can request user authorization
2. **Webhook Signing**: HMAC signatures for webhook payloads
3. **GraphQL API**: Alternative to REST for complex queries
4. **SDK Generation**: Auto-generate client libraries
5. **API Playground**: Built-in API explorer
6. **Usage Analytics**: Track API usage per key
7. **IP Whitelisting**: Restrict keys to specific IPs
8. **Team API Keys**: Keys owned by teams instead of users

### Production Recommendations

Before launching REST API v2 to production:

1. **Replace in-memory rate limiting with Redis**
2. **Add API request logging and monitoring**
3. **Set up alerts for API errors and rate limits**
4. **Implement request signing for webhooks**
5. **Add API usage billing/quotas**
6. **Create comprehensive API documentation site**
7. **Build SDK libraries for popular languages**
8. **Add API versioning strategy**
9. **Implement API deprecation workflow**
10. **Set up dedicated API subdomain** (api.yourdomain.com)

---

## Summary

### tRPC vs REST API v2

| Feature | tRPC | REST API v2 |
|---------|------|-------------|
| **Purpose** | Internal web app | External developers |
| **Type Safety** | ✅ Full | ❌ None (JSON) |
| **Authentication** | Session cookies | API keys |
| **Rate Limiting** | User-based | API key-based |
| **Documentation** | Type definitions | OpenAPI spec |
| **Use Cases** | React components | Mobile apps, integrations |
| **Performance** | Batched requests | Individual requests |
| **DX** | Excellent (autocomplete) | Good (standard REST) |

### Key Takeaways

1. **Use tRPC** for all internal web application development
2. **Use REST API v2** for mobile apps, integrations, and third-party developers
3. **API keys** provide secure, scoped access to REST API v2
4. **Rate limiting** prevents abuse and ensures fair usage
5. **Both APIs** can coexist and serve different purposes

---

## Support

For issues or questions:
- Check `/api/v2/docs` for API documentation
- Review this guide for implementation details
- Open an issue on GitHub
- Contact the development team

**Generated:** 2025-11-16
**Version:** 2.0.0
**Phase:** 1.4 - API Architecture Enhancement
