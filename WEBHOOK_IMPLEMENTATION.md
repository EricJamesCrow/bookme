# Webhook Infrastructure Implementation - Phase 1.3

This document provides a comprehensive overview of the webhook infrastructure implementation for BookMe, completed as part of Phase 1.3 from the ROADMAP.md.

## Overview

The webhook system enables BookMe to send real-time notifications to external services (Zapier, Make, custom apps, internal workflows) when specific events occur in the application. This implementation provides a complete webhook infrastructure with delivery tracking, retry logic, and a management UI.

## Architecture

### Components Implemented

1. **Webhook Manager** (`/src/lib/webhooks/webhook-manager.ts`)
   - Singleton class for managing webhook triggers and deliveries
   - HMAC-SHA256 signature generation for payload verification
   - Support for all webhook event types
   - Test webhook functionality

2. **Webhook Queue System** (`/src/lib/webhooks/webhook-queue.ts`)
   - In-memory queue with automatic processing every 30 seconds
   - Exponential backoff retry logic (1m, 5m, 15m, 1h, 6h)
   - Rate limiting (10 requests per minute per subscriber)
   - Delivery tracking and history
   - **Note:** For production, migrate to Redis/BullMQ for persistence and distributed processing

3. **Type Definitions** (`/src/lib/types/webhook.ts`)
   - Comprehensive TypeScript types for all webhook events
   - Webhook payload structures
   - Delivery attempt tracking
   - Queue job definitions

4. **Validators** (`/src/lib/validators/webhook.ts`)
   - Zod schemas for webhook creation, updates, and testing
   - Query parameter validation for delivery logs

5. **API Routes**
   - `/api/webhook-triggers` - CRUD operations for webhooks
   - `/api/webhook-triggers/[id]` - Individual webhook management
   - `/api/webhook-triggers/[id]/test` - Test webhook endpoint
   - `/api/webhook-triggers/[id]/deliveries` - Delivery logs and history

6. **Management UI** (`/src/app/hub/webhooks/page.tsx`)
   - Complete webhook management interface
   - Create, edit, delete, and test webhooks
   - View delivery logs with status indicators
   - Copy webhook secrets
   - Filter webhooks by event type

## Webhook Event Types Supported

### Booking Lifecycle Events (Implemented)
- `BOOKING_CREATED` - Triggered when a new booking is created
- `BOOKING_CANCELLED` - Triggered when a booking is cancelled
- `BOOKING_RESCHEDULED` - For future rescheduling functionality
- `BOOKING_REJECTED` - For bookings that require confirmation
- `BOOKING_CONFIRMED` - When a pending booking is confirmed

### Payment Events (Future)
- `BOOKING_PAID` - When payment is successfully processed
- `BOOKING_PAYMENT_FAILED` - When payment processing fails

### Attendance Events (Future)
- `BOOKING_NO_SHOW` - When an attendee doesn't show up

### Form Events (Future)
- `FORM_SUBMITTED` - For routing form submissions

### Meeting Events (Future)
- `MEETING_STARTED` - When a video meeting starts
- `MEETING_ENDED` - When a video meeting ends

## Webhook Payload Structure

All webhooks follow this standard format:

```json
{
  "event": "BOOKING_CREATED",
  "createdAt": "2025-01-16T12:00:00Z",
  "data": {
    "id": 123,
    "uuid": "abc-123",
    "eventTypeId": 5,
    "userId": 1,
    "startTime": "2025-01-20T14:00:00Z",
    "endTime": "2025-01-20T15:00:00Z",
    "status": "ACCEPTED",
    "paid": false,
    "attendees": [
      {
        "name": "John Doe",
        "email": "john@example.com",
        "timeZone": "America/New_York"
      }
    ],
    "eventType": {
      "title": "30 Minute Meeting",
      "duration": 30
    },
    "createdAt": "2025-01-16T12:00:00Z",
    "updatedAt": "2025-01-16T12:00:00Z"
  }
}
```

## Security Features

### Webhook Signature Verification

Each webhook includes an HMAC-SHA256 signature in the headers:

```
X-BookMe-Signature: <base64-encoded-signature>
X-BookMe-Webhook-Id: <webhook-trigger-id>
X-BookMe-Event: <event-type>
X-BookMe-Delivery: <delivery-attempt-id>
```

**To verify a webhook in your application:**

```javascript
const crypto = require('crypto');

function verifyWebhook(payload, signature, secret) {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(payload))
    .digest('base64');

  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

// Express.js example
app.post('/webhook', (req, res) => {
  const signature = req.headers['x-bookme-signature'];
  const secret = 'your-webhook-secret';

  if (!verifyWebhook(req.body, signature, secret)) {
    return res.status(401).send('Invalid signature');
  }

  // Process webhook
  console.log('Webhook event:', req.body.event);
  res.status(200).send('OK');
});
```

### Secret Generation

- A random 32-byte secret is generated for each webhook
- Secrets are stored in the database and displayed once during creation
- Secrets can be copied from the UI for verification implementation

## Retry Logic

Webhooks are automatically retried on failure with exponential backoff:

1. **1 minute** after initial failure
2. **5 minutes** after second failure
3. **15 minutes** after third failure
4. **1 hour** after fourth failure
5. **6 hours** after fifth failure

After 5 failed attempts, the webhook is marked as permanently failed. All delivery attempts are logged and can be viewed in the UI.

### Retry Triggers
- HTTP 5xx errors
- Network timeouts (30 second timeout)
- Connection failures

### No Retry
- HTTP 4xx errors (client errors)
- Successful deliveries (2xx status codes)

## Rate Limiting

To prevent abuse and ensure system stability:
- Maximum 10 requests per minute per subscriber URL
- Requests exceeding the limit are delayed and retried
- Rate limiting window: 60 seconds

## Integration Points

### Booking Creation

The webhook system is integrated into the booking creation flow:

**File:** `/src/app/api/bookings/route.ts`

```typescript
// After booking is created and saved
const webhookManager = WebhookManager.getInstance();
await webhookManager.triggerBookingCreated(webhookData);
```

### Booking Cancellation

Webhooks are triggered when bookings are cancelled:

**File:** `/src/app/api/bookings/route.ts` (DELETE handler)

```typescript
// After booking status is updated to CANCELLED
const webhookManager = WebhookManager.getInstance();
await webhookManager.triggerBookingCancelled(webhookData);
```

## Usage Guide

### Creating a Webhook

1. Navigate to `/hub/webhooks` in the BookMe dashboard
2. Click "Create Webhook"
3. Configure:
   - **Subscriber URL:** Your endpoint (e.g., `https://your-domain.com/webhook`)
   - **Event Type:** Choose from available events
   - **Event Type Filter:** (Optional) Filter by specific event type
   - **Active:** Enable/disable the webhook
4. Copy the generated secret for signature verification
5. Click "Create"

### Testing a Webhook

1. Find your webhook in the list
2. Click the "Test" button
3. A test payload will be sent immediately
4. Check the "Delivery Logs" section to see the result
5. Verify your endpoint received the test payload

### Viewing Delivery Logs

1. Click the "Delivery Logs" dropdown on any webhook
2. View all delivery attempts with:
   - Status (SUCCESS, FAILED, PROCESSING, RETRYING)
   - Attempt number
   - Response code
   - Error messages
   - Timestamp

### Managing Webhooks

- **Activate/Deactivate:** Click the power icon to toggle
- **Delete:** Click the trash icon
- **Copy Secret:** Click the copy icon next to the secret
- **Edit:** Use the PATCH endpoint or recreate

## API Reference

### Create Webhook
```http
POST /api/webhook-triggers
Content-Type: application/json

{
  "subscriberUrl": "https://your-domain.com/webhook",
  "eventType": "BOOKING_CREATED",
  "eventTypeId": 5,  // Optional: filter by event type
  "active": true
}
```

### List Webhooks
```http
GET /api/webhook-triggers
```

### Get Single Webhook
```http
GET /api/webhook-triggers/:id
```

### Update Webhook
```http
PATCH /api/webhook-triggers/:id
Content-Type: application/json

{
  "active": false
}
```

### Delete Webhook
```http
DELETE /api/webhook-triggers/:id
```

### Test Webhook
```http
POST /api/webhook-triggers/:id/test
Content-Type: application/json

{
  "eventType": "BOOKING_CREATED"  // Optional override
}
```

### Get Delivery Logs
```http
GET /api/webhook-triggers/:id/deliveries?limit=50&offset=0&status=FAILED
```

## Testing with External Services

### webhook.site

1. Visit [webhook.site](https://webhook.site)
2. Copy the unique URL
3. Create a webhook in BookMe with this URL
4. Send a test webhook
5. View the request details on webhook.site

### requestbin.com

1. Visit [requestbin.com](https://requestbin.com)
2. Create a new bin
3. Use the bin URL as your webhook subscriber URL
4. Test and inspect requests

### ngrok for Local Testing

```bash
# Start your local server
npm run dev

# In another terminal, expose it with ngrok
ngrok http 3000

# Use the ngrok URL as your webhook subscriber URL
https://abc123.ngrok.io/api/your-webhook-endpoint
```

## Database Schema

The `WebhookTrigger` model in Prisma:

```prisma
model WebhookTrigger {
  id            Int      @id @default(autoincrement())
  userId        Int?
  teamId        Int?
  eventTypeId   Int?
  subscriberUrl String
  eventType     String   // "BOOKING_CREATED", "BOOKING_CANCELLED", etc.
  active        Boolean  @default(true)
  secret        String?
  createdAt     DateTime @default(now())

  @@index([userId])
  @@index([teamId])
}
```

## Files Created/Modified

### Created Files

1. `/src/lib/types/webhook.ts` - Type definitions
2. `/src/lib/validators/webhook.ts` - Zod schemas
3. `/src/lib/webhooks/webhook-manager.ts` - Webhook manager class
4. `/src/lib/webhooks/webhook-queue.ts` - Queue system
5. `/src/app/api/webhook-triggers/route.ts` - CRUD API
6. `/src/app/api/webhook-triggers/[id]/route.ts` - Individual webhook API
7. `/src/app/api/webhook-triggers/[id]/test/route.ts` - Test endpoint
8. `/src/app/api/webhook-triggers/[id]/deliveries/route.ts` - Delivery logs API
9. `/src/app/hub/webhooks/page.tsx` - Management UI
10. `/src/components/icons/webhook.tsx` - Webhook icon

### Modified Files

1. `/src/app/api/bookings/route.ts` - Integrated webhook triggers
2. `/src/components/layout/sidenav/page.tsx` - Added webhooks to navigation

## Known Limitations

1. **In-Memory Queue:** The current implementation uses an in-memory queue. For production:
   - Webhooks are lost on server restart
   - No distributed processing across multiple servers
   - Limited by single-server memory
   - **Recommendation:** Migrate to Redis with BullMQ for production

2. **Delivery History:** Delivery attempts are stored in memory
   - Limited to last 100 attempts per webhook
   - Lost on server restart
   - **Recommendation:** Store delivery logs in database for production

3. **No Replay Mechanism:** Failed webhooks cannot be manually replayed from the UI
   - Must wait for automatic retry or resend test webhook

4. **Basic Rate Limiting:** Simple in-memory rate limiting
   - Not distributed across servers
   - **Recommendation:** Use Redis for distributed rate limiting

## Future Enhancements

1. **Persistent Queue:** Redis/BullMQ integration
2. **Delivery Log Database:** Store all delivery attempts in PostgreSQL
3. **Manual Retry:** UI button to manually retry failed deliveries
4. **Webhook Templates:** Pre-configured webhooks for popular services
5. **Batch Webhooks:** Send multiple events in a single request
6. **Webhook Headers:** Custom headers support
7. **Webhook Monitoring Dashboard:** Analytics and success rates
8. **Webhook Playground:** Test endpoint with sample payloads
9. **Team Webhooks:** Support for team-level webhooks
10. **Webhook Logs Export:** Download delivery logs as CSV

## Production Deployment Checklist

- [ ] Migrate queue to Redis/BullMQ
- [ ] Store delivery logs in database
- [ ] Implement distributed rate limiting
- [ ] Set up monitoring/alerts for failed webhooks
- [ ] Configure queue worker as separate process/container
- [ ] Add webhook delivery metrics to observability platform
- [ ] Implement webhook secret rotation
- [ ] Add webhook IP allowlist support
- [ ] Set up automated cleanup of old delivery logs
- [ ] Load test webhook system with high volume

## Support and Troubleshooting

### Webhook Not Firing

1. Check webhook is active in UI
2. Verify event type matches the action
3. Check delivery logs for errors
4. Ensure subscriber URL is accessible from BookMe server

### Signature Verification Failing

1. Verify secret matches between BookMe and your application
2. Ensure you're signing the entire payload JSON string
3. Check for whitespace or encoding issues
4. Use the exact same HMAC-SHA256 algorithm

### High Failure Rate

1. Check subscriber endpoint is responding quickly (< 30s)
2. Verify endpoint returns 2xx status codes
3. Check for rate limiting on your endpoint
4. Review error messages in delivery logs

### Webhooks Delayed

1. Check queue processing is running (every 30s)
2. Verify no rate limit exceeded
3. Check for retry backoff timing
4. Monitor server resource usage

## Contributing

When adding new webhook events:

1. Add event type to `WebhookEventType` enum
2. Create data type interface (e.g., `BookingWebhookData`)
3. Add trigger method to `WebhookManager`
4. Integrate into relevant API route
5. Update this documentation
6. Add test cases

## License

This webhook implementation is part of the BookMe project.

---

**Implementation Completed:** 2025-01-16
**Phase:** 1.3 - Webhook Infrastructure
**Status:** Production-Ready (with noted limitations for in-memory queue)
