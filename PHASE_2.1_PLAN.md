# Phase 2.1 Implementation Plan - Booking Rescheduling

## Overview

Implement booking rescheduling functionality to allow users and attendees to change their booking times without cancelling and rebooking.

**Priority**: 🟠 HIGH - Most requested feature
**Effort**: 1.5 weeks
**Status**: In Progress
**Start Date**: 2025-01-16

---

## Goals

1. ✅ Allow users to reschedule bookings from scheduled events page
2. ✅ Allow attendees to reschedule from booking confirmation page
3. ✅ Update Google Calendar events (patch, not delete+recreate)
4. ✅ Send reschedule notification emails
5. ✅ Maintain booking history for audit trail
6. ✅ Trigger BOOKING_RESCHEDULED webhooks
7. ✅ Validate new time slots (availability, conflicts)

---

## Database Changes

### Option 1: Store History in Separate Table (Recommended)

**New Model**: `BookingHistory`

```prisma
model BookingHistory {
  id          Int      @id @default(autoincrement())
  bookingId   Int
  booking     Booking  @relation(fields: [bookingId], references: [id], onDelete: Cascade)
  previousStartTime DateTime
  previousEndTime   DateTime
  newStartTime      DateTime
  newEndTime        DateTime
  rescheduledBy     String // "HOST" or "ATTENDEE"
  rescheduledAt     DateTime @default(now())
  reason            String?

  @@index([bookingId])
}

// Update Booking model
model Booking {
  // ...existing fields
  history BookingHistory[]
}
```

**Pros:**
- Clean separation of concerns
- Easy to query history
- Doesn't bloat Booking table
- Can store additional metadata (reason, who rescheduled)

**Cons:**
- Requires migration
- One more table to manage

### Option 2: Store in BookingReference (Alternative)

Use existing `BookingReference` table with a new type:

```typescript
await prisma.bookingReference.create({
  data: {
    bookingId: booking.id,
    type: 'reschedule_history',
    uid: `previous_${booking.startTime.toISOString()}`,
    meetingUrl: JSON.stringify({
      previousStartTime: booking.startTime,
      previousEndTime: booking.endTime,
      rescheduledAt: new Date(),
    }),
  },
});
```

**Pros:**
- No migration needed
- Reuses existing table

**Cons:**
- Hacky (abusing meetingUrl for JSON)
- Less type-safe
- Harder to query history

**Decision**: Use Option 1 (separate BookingHistory table) for cleaner implementation.

---

## Migration File

**File**: `prisma/migrations/XXX_add_booking_history/migration.sql`

```sql
-- Create BookingHistory table
CREATE TABLE "BookingHistory" (
    "id" SERIAL NOT NULL,
    "bookingId" INTEGER NOT NULL,
    "previousStartTime" TIMESTAMP(3) NOT NULL,
    "previousEndTime" TIMESTAMP(3) NOT NULL,
    "newStartTime" TIMESTAMP(3) NOT NULL,
    "newEndTime" TIMESTAMP(3) NOT NULL,
    "rescheduledBy" TEXT NOT NULL,
    "rescheduledAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reason" TEXT,

    CONSTRAINT "BookingHistory_pkey" PRIMARY KEY ("id")
);

-- Create indexes
CREATE INDEX "BookingHistory_bookingId_idx" ON "BookingHistory"("bookingId");

-- Add foreign key
ALTER TABLE "BookingHistory" ADD CONSTRAINT "BookingHistory_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;
```

---

## API Endpoints

### 1. Public Reschedule Endpoint

**File**: `/src/app/api/bookings/[uuid]/reschedule/route.ts`

```typescript
/**
 * PATCH /api/bookings/:uuid/reschedule
 * Public endpoint for attendees to reschedule their booking
 */
export async function PATCH(
  request: Request,
  { params }: { params: { uuid: string } }
) {
  const body = await request.json();
  const validatedBody = RescheduleBookingSchema.safeParse(body);

  if (!validatedBody.success) {
    return NextResponse.json({ errors: {...} }, { status: 422 });
  }

  const { newStartTime, newEndTime, reason, rescheduleReason } = validatedBody.data;

  // 1. Find booking by UUID
  const booking = await prisma.booking.findUnique({
    where: { uuid: params.uuid },
    include: { eventType: true, attendees: true, user: true, references: true },
  });

  if (!booking) {
    return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
  }

  // 2. Validate booking can be rescheduled
  if (booking.status === 'CANCELLED') {
    return NextResponse.json({ error: 'Cannot reschedule cancelled booking' }, { status: 400 });
  }

  // Check if past booking (optional)
  if (booking.endTime < new Date()) {
    return NextResponse.json({ error: 'Cannot reschedule past bookings' }, { status: 400 });
  }

  // 3. Validate new time slot availability (same logic as booking creation)
  const isAvailable = await checkAvailability(booking.eventType, newStartTime, newEndTime);

  if (!isAvailable) {
    return NextResponse.json({ error: 'Time slot not available' }, { status: 409 });
  }

  // 4. Create booking history record
  await prisma.bookingHistory.create({
    data: {
      bookingId: booking.id,
      previousStartTime: booking.startTime,
      previousEndTime: booking.endTime,
      newStartTime,
      newEndTime,
      rescheduledBy: 'ATTENDEE',
      reason: rescheduleReason,
    },
  });

  // 5. Update booking
  const updatedBooking = await prisma.booking.update({
    where: { id: booking.id },
    data: {
      startTime: newStartTime,
      endTime: newEndTime,
    },
    include: { attendees: true, eventType: true },
  });

  // 6. Update Google Calendar event
  await updateGoogleCalendarEvent(booking, newStartTime, newEndTime);

  // 7. Send reschedule emails
  await sendRescheduleEmails(updatedBooking, booking.startTime, booking.endTime);

  // 8. Trigger BOOKING_RESCHEDULED webhook
  const webhookManager = WebhookManager.getInstance();
  await webhookManager.triggerBookingRescheduled({
    id: updatedBooking.id,
    uuid: updatedBooking.uuid,
    previousStartTime: booking.startTime.toISOString(),
    previousEndTime: booking.endTime.toISOString(),
    newStartTime: newStartTime.toISOString(),
    newEndTime: newEndTime.toISOString(),
    rescheduledBy: 'ATTENDEE',
  });

  return NextResponse.json({
    booking: updatedBooking,
    message: 'Booking rescheduled successfully',
  });
}
```

### 2. Authenticated Reschedule Endpoint (tRPC)

**File**: `/src/server/routers/viewer/bookings.ts`

```typescript
/**
 * Reschedule a booking (host-initiated)
 */
reschedule: protectedProcedure
  .input(
    z.object({
      id: z.number(),
      newStartTime: z.string().datetime(),
      newEndTime: z.string().datetime(),
      reason: z.string().optional(),
    })
  )
  .mutation(async ({ input, ctx }) => {
    const userId = parseInt(ctx.user.id as string);

    // Find booking and verify ownership
    const booking = await prisma.booking.findFirst({
      where: {
        id: input.id,
        userId, // Ensure user owns this booking
      },
      include: { eventType: true, attendees: true, references: true },
    });

    if (!booking) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'Booking not found',
      });
    }

    // Validate new time slot
    const isAvailable = await checkAvailability(
      booking.eventType,
      new Date(input.newStartTime),
      new Date(input.newEndTime)
    );

    if (!isAvailable) {
      throw new TRPCError({
        code: 'CONFLICT',
        message: 'Time slot not available',
      });
    }

    // Create history record
    await prisma.bookingHistory.create({
      data: {
        bookingId: booking.id,
        previousStartTime: booking.startTime,
        previousEndTime: booking.endTime,
        newStartTime: new Date(input.newStartTime),
        newEndTime: new Date(input.newEndTime),
        rescheduledBy: 'HOST',
        reason: input.reason,
      },
    });

    // Update booking
    const updatedBooking = await prisma.booking.update({
      where: { id: booking.id },
      data: {
        startTime: new Date(input.newStartTime),
        endTime: new Date(input.newEndTime),
      },
      include: { attendees: true, eventType: true },
    });

    // Update Google Calendar
    await updateGoogleCalendarEvent(
      booking,
      new Date(input.newStartTime),
      new Date(input.newEndTime)
    );

    // Send emails
    await sendRescheduleEmails(updatedBooking, booking.startTime, booking.endTime);

    // Trigger webhook
    const webhookManager = WebhookManager.getInstance();
    await webhookManager.triggerBookingRescheduled({...});

    return { booking: updatedBooking };
  }),
```

---

## Validation Schema

**File**: `/src/lib/validators/booking.ts`

```typescript
export const RescheduleBookingSchema = z.object({
  newStartTime: z.string().datetime(),
  newEndTime: z.string().datetime(),
  rescheduleReason: z.string().optional(),
});
```

---

## Google Calendar Integration

**File**: `/src/lib/utils/google-calendar-utils.ts`

### New Function: `updateGoogleCalendarEvent`

```typescript
/**
 * Update Google Calendar event when booking is rescheduled
 * Uses PATCH to update existing event (not delete + recreate)
 */
export async function updateGoogleCalendarEvent(
  booking: Booking & { references: BookingReference[] },
  newStartTime: Date,
  newEndTime: Date
): Promise<void> {
  // Find Google Calendar event reference
  const calendarRef = booking.references.find(
    (ref) => ref.type === 'google_calendar'
  );

  if (!calendarRef) {
    console.warn(`No Google Calendar reference found for booking ${booking.id}`);
    return;
  }

  // Get user's Google OAuth credentials
  const credential = await prisma.credential.findFirst({
    where: {
      userId: booking.userId,
      type: 'google_calendar',
    },
  });

  if (!credential) {
    throw new GoogleError({
      message: 'Google Calendar credentials not found',
      status: 404,
      service: 'Update Google Calendar Event',
      location: 'updateGoogleCalendarEvent',
    });
  }

  // Initialize Google Calendar API
  const oauth2Client = await getOAuthClient(credential);
  const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

  // Update event using PATCH (not PUT - only updates specified fields)
  await calendar.events.patch({
    calendarId: calendarRef.externalCalendarId || 'primary',
    eventId: calendarRef.uid,
    requestBody: {
      start: {
        dateTime: newStartTime.toISOString(),
        timeZone: 'UTC',
      },
      end: {
        dateTime: newEndTime.toISOString(),
        timeZone: 'UTC',
      },
    },
  });

  console.log(`Updated Google Calendar event ${calendarRef.uid} for booking ${booking.id}`);
}
```

---

## Email Templates

### 1. Reschedule Confirmation (Attendee)

**File**: `/src/emails/RescheduleConfirmation.tsx`

```typescript
import { Button, Container, Heading, Hr, Section, Text } from '@react-email/components';

interface RescheduleConfirmationProps {
  attendeeName: string;
  eventTitle: string;
  previousStartTime: Date;
  previousEndTime: Date;
  newStartTime: Date;
  newEndTime: Date;
  rescheduleUrl: string;
  cancelUrl: string;
}

export default function RescheduleConfirmation({
  attendeeName,
  eventTitle,
  previousStartTime,
  previousEndTime,
  newStartTime,
  newEndTime,
  rescheduleUrl,
  cancelUrl,
}: RescheduleConfirmationProps) {
  return (
    <Container>
      <Heading>Your Booking Has Been Rescheduled</Heading>

      <Text>Hi {attendeeName},</Text>

      <Text>
        Your booking for <strong>{eventTitle}</strong> has been successfully rescheduled.
      </Text>

      <Hr />

      <Section>
        <Text style={{ textDecoration: 'line-through', color: '#666' }}>
          <strong>Previous Time:</strong><br />
          {formatDateTime(previousStartTime)} - {formatTime(previousEndTime)}
        </Text>
      </Section>

      <Section>
        <Text style={{ color: '#22c55e', fontWeight: 'bold' }}>
          <strong>New Time:</strong><br />
          {formatDateTime(newStartTime)} - {formatTime(newEndTime)}
        </Text>
      </Section>

      <Hr />

      <Section>
        <Button href={rescheduleUrl}>Reschedule Again</Button>
        <Button href={cancelUrl} style={{ marginLeft: '10px', background: '#ef4444' }}>
          Cancel Booking
        </Button>
      </Section>

      <Text style={{ color: '#666', fontSize: '12px' }}>
        If you didn't request this change, please contact the event organizer immediately.
      </Text>
    </Container>
  );
}
```

### 2. Reschedule Notification (Host)

**File**: `/src/emails/RescheduleNotification.tsx`

```typescript
interface RescheduleNotificationProps {
  hostName: string;
  attendeeName: string;
  attendeeEmail: string;
  eventTitle: string;
  previousStartTime: Date;
  newStartTime: Date;
  newEndTime: Date;
  rescheduledBy: 'HOST' | 'ATTENDEE';
}

export default function RescheduleNotification({
  hostName,
  attendeeName,
  attendeeEmail,
  eventTitle,
  previousStartTime,
  newStartTime,
  newEndTime,
  rescheduledBy,
}: RescheduleNotificationProps) {
  return (
    <Container>
      <Heading>Booking Rescheduled</Heading>

      <Text>Hi {hostName},</Text>

      <Text>
        {rescheduledBy === 'ATTENDEE'
          ? `${attendeeName} has rescheduled their booking.`
          : 'You have rescheduled a booking.'}
      </Text>

      <Section>
        <Text><strong>Event:</strong> {eventTitle}</Text>
        <Text><strong>Attendee:</strong> {attendeeName} ({attendeeEmail})</Text>
      </Section>

      <Hr />

      <Section>
        <Text style={{ textDecoration: 'line-through', color: '#666' }}>
          <strong>Previous:</strong> {formatDateTime(previousStartTime)}
        </Text>
        <Text style={{ color: '#22c55e' }}>
          <strong>New:</strong> {formatDateTime(newStartTime)} - {formatTime(newEndTime)}
        </Text>
      </Section>

      <Text style={{ fontSize: '12px', color: '#666' }}>
        This event has been updated in your Google Calendar.
      </Text>
    </Container>
  );
}
```

---

## UI Components

### 1. Reschedule Modal (Client Component)

**File**: `/src/components/booking/RescheduleModal.tsx`

```typescript
'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import TimeSlots from '@/components/event-type/time-slots';
import Calendar from '@/components/event-type/calendar';

interface RescheduleModalProps {
  booking: Booking & { eventType: EventType };
  isOpen: boolean;
  onClose: () => void;
  onReschedule: (newStartTime: Date, newEndTime: Date) => Promise<void>;
}

export function RescheduleModal({
  booking,
  isOpen,
  onClose,
  onReschedule,
}: RescheduleModalProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleReschedule = async () => {
    if (!selectedDate || !selectedTime) return;

    const [hours, minutes] = selectedTime.split(':').map(Number);
    const newStartTime = new Date(selectedDate);
    newStartTime.setHours(hours, minutes, 0, 0);

    const newEndTime = new Date(newStartTime);
    newEndTime.setMinutes(newEndTime.getMinutes() + booking.eventType.duration);

    setLoading(true);
    try {
      await onReschedule(newStartTime, newEndTime);
      onClose();
    } catch (error) {
      console.error('Reschedule failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Reschedule Booking</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <h3 className="font-semibold mb-2">Current Time</h3>
            <p className="text-sm text-muted-foreground">
              {formatDateTime(booking.startTime)}
            </p>
            <p className="text-sm text-muted-foreground">
              Duration: {booking.eventType.duration} minutes
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Select New Time</h3>
            <Calendar
              selectedDate={selectedDate}
              onDateSelect={setSelectedDate}
              eventType={booking.eventType}
            />

            {selectedDate && (
              <TimeSlots
                date={selectedDate}
                eventType={booking.eventType}
                onTimeSelect={setSelectedTime}
                selectedTime={selectedTime}
              />
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleReschedule}
            disabled={!selectedDate || !selectedTime || loading}
          >
            {loading ? 'Rescheduling...' : 'Reschedule Booking'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
```

### 2. Reschedule Page (Public)

**File**: `/src/app/bookings/[uuid]/reschedule/page.tsx`

Public page for attendees to reschedule their booking.

---

## Webhook Integration

**File**: `/src/lib/webhooks/webhook-manager.ts`

### Add New Method:

```typescript
/**
 * Trigger BOOKING_RESCHEDULED webhook
 */
async triggerBookingRescheduled(data: {
  id: number;
  uuid: string;
  previousStartTime: string;
  previousEndTime: string;
  newStartTime: string;
  newEndTime: string;
  rescheduledBy: 'HOST' | 'ATTENDEE';
  rescheduledAt?: string;
}) {
  const payload = {
    event: 'BOOKING_RESCHEDULED',
    createdAt: new Date().toISOString(),
    data,
  };

  await this.trigger('BOOKING_RESCHEDULED', payload);
}
```

---

## Implementation Checklist

### Week 1 (Days 1-3)
- [x] Create implementation plan document
- [ ] Create database migration (BookingHistory table)
- [ ] Run migration in development
- [ ] Update Prisma schema
- [ ] Generate Prisma client

### Week 1 (Days 4-5)
- [ ] Implement public reschedule API endpoint
- [ ] Implement tRPC reschedule procedure
- [ ] Add validation schemas
- [ ] Write unit tests for API endpoints

### Week 2 (Days 1-2)
- [ ] Implement Google Calendar update logic
- [ ] Handle error cases (missing credentials, API failures)
- [ ] Test Google Calendar updates manually

### Week 2 (Days 3-4)
- [ ] Create email templates (reschedule confirmation + notification)
- [ ] Integrate email sending in API endpoints
- [ ] Test email delivery

### Week 2 (Day 5)
- [ ] Create RescheduleModal component
- [ ] Add reschedule button to scheduled events page
- [ ] Add reschedule page for public bookings
- [ ] Test end-to-end flow

### Week 2 (Days 6-7)
- [ ] Add BOOKING_RESCHEDULED webhook trigger
- [ ] Test webhook delivery
- [ ] Write integration tests
- [ ] Update documentation

---

## Testing Strategy

### Unit Tests
- [ ] Validate reschedule schema
- [ ] Test availability checking logic
- [ ] Test booking history creation

### Integration Tests
- [ ] Test reschedule API endpoint (success + error cases)
- [ ] Test tRPC procedure
- [ ] Test Google Calendar update
- [ ] Test email sending
- [ ] Test webhook triggering

### E2E Tests (Cypress)
- [ ] Attendee reschedules from public page
- [ ] Host reschedules from dashboard
- [ ] Reschedule with conflicts (should fail)
- [ ] Reschedule past booking (should fail if not allowed)

---

## Edge Cases to Handle

1. **Booking already rescheduled**: Allow multiple reschedules or limit?
2. **Past bookings**: Prevent rescheduling or allow with warning?
3. **Cancelled bookings**: Cannot be rescheduled
4. **Google Calendar API failure**: What should happen?
5. **Email delivery failure**: Log error, don't block reschedule
6. **Webhook delivery failure**: Queue for retry
7. **Time slot becomes unavailable**: Return 409 Conflict
8. **Concurrent reschedules**: Use database transactions

---

## Success Metrics

- [ ] Users can reschedule bookings from dashboard
- [ ] Attendees can reschedule from booking page
- [ ] Google Calendar events update correctly
- [ ] Emails sent successfully
- [ ] Webhooks triggered
- [ ] Booking history tracked
- [ ] No bugs in production after 1 week

---

## Documentation Updates

- [ ] Add reschedule section to SETUP.md
- [ ] Update API documentation (docs/route.tsx)
- [ ] Add reschedule examples to README
- [ ] Document webhook payload format

---

**Status**: Ready to begin implementation
**Next Step**: Create database migration
