# BookMe - Product Roadmap

**Comprehensive feature roadmap to achieve competitive parity with Calendly and Cal.com**

Last Updated: 2025-01-15

---

## Executive Summary

BookMe is currently at **~5% feature parity** with Cal.com, with strong foundational features but missing critical capabilities needed for market competitiveness. This roadmap outlines an **8-phase, 21-month plan** to transform BookMe into a full-featured scheduling platform that can compete with both Calendly and Cal.com.

**Key Milestones:**
- **Month 4:** Minimum Viable Competitor (compete with basic Calendly)
- **Month 6:** Team-Ready Product (compete with Calendly Teams)
- **Month 8:** Automation-Enabled Platform (compete with Calendly Professional)
- **Month 12:** Full-Featured Platform (compete with Calendly Enterprise)
- **Month 21:** Enterprise-Ready Solution (full Cal.com parity)

---

## Current State Analysis

### Existing Features ✅

**Authentication & User Management:**
- Email/password authentication with bcrypt
- Google OAuth integration
- Session management via NextAuth.js
- Username uniqueness with auto-suffixing

**Scheduling Core:**
- Event type creation and management
- User availability settings (single schedule)
- Public booking pages (`/[username]/[eventType]`)
- Booking creation with conflict detection
- Basic scheduled events dashboard
- Booking cancellation (status update only, preserves history)

**Calendar Integration:**
- One-way Google Calendar sync (BookMe → Google)
- OAuth token refresh
- Basic unavailability blocking

**Communication:**
- Email confirmations via Resend
- React Email templates

**Infrastructure:**
- PostgreSQL database with Prisma ORM
- Next.js 14 App Router
- TypeScript
- Tailwind CSS
- Custom calendar UI (built from scratch)

### Critical Gaps ❌

**Feature Categories Missing:**
- ❌ Two-way Google Calendar sync
- ❌ Booking rescheduling
- ❌ Multiple schedules per user
- ❌ Date overrides and exceptions
- ❌ Team/organization features (entire category)
- ❌ Round-robin and collective scheduling
- ❌ Workflow automation system
- ❌ Routing forms
- ❌ Payment processing
- ❌ Most integrations (1 vs 108+)
- ❌ Public API
- ❌ Platform OAuth
- ❌ Advanced analytics
- ❌ Enterprise features (SSO, RBAC)

---

## Feature Dependency Map

Understanding dependencies is critical for prioritization. Features higher in the tree unlock multiple downstream features.

```
FOUNDATION TIER (Required by everything)
├─ Database Schema Enhancements ──────┐
├─ API Architecture (tRPC/REST v2) ───┤
├─ Webhook System Infrastructure ─────┤── Unlocks 30+ features
└─ Calendar Cache System ─────────────┘

CORE PLATFORM TIER (Required by most features)
├─ Booking Rescheduling ← Database Schema
├─ Two-Way Calendar Sync ← Webhook Infrastructure + Calendar Cache
├─ Multiple Calendar Integration ← Two-Way Sync
├─ Multiple Schedules ← Database Schema
├─ Event Type Templates ← Database Schema
└─ Custom Booking Fields ← Database Schema

TEAM TIER (Required for collaboration)
├─ Team Management ← Database Schema + API
├─ Team Event Types ← Teams + Event Type Templates
├─ Team Availability ← Teams + Multiple Schedules
├─ Round-Robin Scheduling ← Teams + Team Event Types
├─ Collective Scheduling ← Teams + Team Event Types
└─ Team Workflows ← Teams + Workflow System

AUTOMATION TIER (High value, moderate dependencies)
├─ Workflow Engine ← Webhook Infrastructure
├─ Email Workflows ← Workflow Engine
├─ SMS Workflows ← Workflow Engine + SMS Integration
├─ Routing Forms ← Workflow Engine + Custom Fields
└─ Conditional Logic ← Routing Forms

MONETIZATION TIER (Revenue generation)
├─ Payment Integration ← API Architecture
├─ Subscription Billing ← Payment Integration + Teams
├─ Credit System ← Payment Integration
└─ Platform Billing ← Payment + Organizations

ENTERPRISE TIER (Advanced features)
├─ Organizations ← Teams
├─ SSO/SAML ← Organizations
├─ RBAC System ← Organizations + Teams
├─ Advanced Analytics ← Database Views + Insights DB
└─ Platform OAuth ← API Architecture
```

---

## Phase 1: Foundation (Weeks 1-4)

**Theme:** Critical infrastructure that unlocks everything else

**Goal:** Build the foundation for all future features without breaking existing functionality

### 1.1 Database Schema Enhancements

**Priority:** 🔴 CRITICAL - Blocks 30+ downstream features
**Effort:** 2 weeks
**Dependencies:** None
**Competitive Impact:** ⭐⭐⭐⭐⭐

**Why This Matters:**
Current schema only supports one schedule per user, doesn't track Google Calendar event IDs (preventing deletion), and lacks team/payment structures.

**Required New Models:**

```prisma
// Multiple schedules per user
model Schedule {
  id           Int          @id @default(autoincrement())
  userId       Int
  user         User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  name         String       // "Work Hours", "Weekend Availability"
  timeZone     String
  isDefault    Boolean      @default(false)
  availability Availability[]
  createdAt    DateTime     @default(now())
  updatedAt    DateTime     @updatedAt
  @@index([userId])
}

// Track external references (Google Calendar event IDs, Zoom meeting IDs, etc.)
model BookingReference {
  id                 Int      @id @default(autoincrement())
  bookingId          Int
  booking            Booking  @relation(fields: [bookingId], references: [id], onDelete: Cascade)
  type               String   // "google_calendar", "zoom", "stripe_payment"
  uid                String   // External ID (Google event ID, Zoom meeting ID, etc.)
  meetingId          String?
  meetingPassword    String?
  meetingUrl         String?
  externalCalendarId String?
  credentialId       Int?
  createdAt          DateTime @default(now())
  @@index([bookingId])
  @@index([type, uid])
}

// Select which calendars to check for conflicts
model SelectedCalendar {
  id             Int        @id @default(autoincrement())
  userId         Int
  user           User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  integration    String     // "google_calendar", "office365_calendar"
  externalId     String     // Calendar ID from the provider
  credentialId   Int
  credential     Credential @relation(fields: [credentialId], references: [id], onDelete: Cascade)
  createdAt      DateTime   @default(now())
  @@unique([userId, integration, externalId])
  @@index([userId])
}

// Choose where to create events
model DestinationCalendar {
  id           Int         @id @default(autoincrement())
  userId       Int?
  eventTypeId  Int?
  integration  String      // "google_calendar", "office365_calendar"
  externalId   String      // Calendar ID from the provider
  credentialId Int
  credential   Credential  @relation(fields: [credentialId], references: [id], onDelete: Cascade)
  primary      Boolean     @default(false)
  createdAt    DateTime    @default(now())
  @@index([userId])
  @@index([eventTypeId])
}

// Teams foundation
model Team {
  id              Int          @id @default(autoincrement())
  name            String
  slug            String       @unique
  logo            String?
  bio             String?
  hideBranding    Boolean      @default(false)
  members         Membership[]
  eventTypes      EventType[]
  createdAt       DateTime     @default(now())
  updatedAt       DateTime     @updatedAt
  @@index([slug])
}

model Membership {
  id        Int        @id @default(autoincrement())
  teamId    Int
  team      Team       @relation(fields: [teamId], references: [id], onDelete: Cascade)
  userId    Int
  user      User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  role      MemberRole @default(MEMBER)
  accepted  Boolean    @default(false)
  createdAt DateTime   @default(now())
  @@unique([teamId, userId])
  @@index([teamId])
  @@index([userId])
}

enum MemberRole {
  OWNER
  ADMIN
  MEMBER
}

// Webhook system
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

// Payment tracking
model Payment {
  id              Int           @id @default(autoincrement())
  bookingId       Int
  booking         Booking       @relation(fields: [bookingId], references: [id], onDelete: Cascade)
  amount          Int           // Amount in cents
  currency        String        @default("usd")
  provider        String        // "stripe", "paypal"
  externalId      String        // Stripe payment intent ID
  status          PaymentStatus @default(PENDING)
  refunded        Boolean       @default(false)
  createdAt       DateTime      @default(now())
  @@index([bookingId])
  @@index([externalId])
}

enum PaymentStatus {
  PENDING
  PROCESSING
  PAID
  FAILED
  REFUNDED
}

// Date-specific availability overrides
model DateOverride {
  id         Int      @id @default(autoincrement())
  userId     Int
  user       User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  date       DateTime @db.Date
  startTime  DateTime? @db.Time
  endTime    DateTime? @db.Time
  available  Boolean  @default(true)  // false = mark as unavailable
  createdAt  DateTime @default(now())
  @@unique([userId, date])
  @@index([userId])
}

// Round-robin host assignments
model Host {
  id          Int       @id @default(autoincrement())
  eventTypeId Int
  eventType   EventType @relation(fields: [eventTypeId], references: [id], onDelete: Cascade)
  userId      Int
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  isFixed     Boolean   @default(false)
  priority    Int?      @default(2)
  weight      Int       @default(100)
  createdAt   DateTime  @default(now())
  @@unique([eventTypeId, userId])
  @@index([eventTypeId])
}
```

**Schema Modifications:**

```prisma
// Add to Booking model
model Booking {
  // ... existing fields
  references  BookingReference[]
  payment     Payment?
}

// Add to EventType model
model EventType {
  // ... existing fields
  teamId                Int?
  team                  Team?              @relation(fields: [teamId], references: [id], onDelete: Cascade)
  scheduleId            Int?
  schedule              Schedule?          @relation(fields: [scheduleId], references: [id])
  hosts                 Host[]
  requiresConfirmation  Boolean            @default(false)
  price                 Int?               @default(0)
  currency              String             @default("usd")
  seatsPerTimeSlot      Int?
  seatsShowAttendees    Boolean            @default(false)
  successRedirectUrl    String?
  @@index([teamId])
}

// Add to User model
model User {
  // ... existing fields
  schedules          Schedule[]
  selectedCalendars  SelectedCalendar[]
  dateOverrides      DateOverride[]
  memberships        Membership[]
  hosts              Host[]
}
```

**Migration Strategy:**
1. Create migration file with all new models
2. Migrate existing `Availability` to default `Schedule`
3. Backfill `BookingReference` for existing Google Calendar events (if event IDs stored elsewhere)
4. Run migration in development first, test thoroughly
5. Deploy to production with zero downtime

**Unlocks:**
- Rescheduling (needs BookingReference)
- Two-way calendar sync (needs SelectedCalendar, BookingReference)
- Multiple schedules (needs Schedule model)
- Teams (needs Team, Membership models)
- Payments (needs Payment model)
- Round-robin (needs Host model)

---

### 1.2 Calendar Cache System

**Priority:** 🔴 CRITICAL - Performance bottleneck
**Effort:** 1 week
**Dependencies:** Database Schema Enhancements
**Competitive Impact:** ⭐⭐⭐⭐

**Why This Matters:**
Currently, every availability check queries Google Calendar API in real-time. This is slow (500ms-2s), hits rate limits, and doesn't scale.

**Implementation:**

```prisma
model CalendarCache {
  id                 Int      @id @default(autoincrement())
  credentialId       Int
  credential         Credential @relation(fields: [credentialId], references: [id], onDelete: Cascade)
  key                String   // Unique cache key
  externalId         String   // Calendar ID from provider
  eventId            String   // Event ID from provider
  startTime          DateTime
  endTime            DateTime
  status             String   // "confirmed", "cancelled", "tentative"
  syncToken          String?  // For incremental sync
  expiresAt          DateTime
  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt
  @@unique([credentialId, externalId, eventId])
  @@index([credentialId, externalId, startTime, endTime])
  @@index([expiresAt])
}
```

**Features:**
- Cache busy times from external calendars
- Incremental sync using sync tokens (only fetch changes)
- Background job refreshes cache every 10 minutes
- TTL-based expiry
- Fallback to real-time API if cache miss

**Performance Impact:**
- Availability check: 2000ms → 50ms (40x faster)
- Booking page load: 3s → 500ms
- Can handle 10x more concurrent users

**Files to Create:**
- `/src/lib/calendar-cache.ts` - Cache management utilities
- `/src/app/api/crons/refresh-calendar-cache/route.ts` - Background refresh job

**Unlocks:**
- Fast availability calculation
- Two-way calendar sync
- Multiple calendar support
- Better user experience

---

### 1.3 Webhook Infrastructure

**Priority:** 🔴 CRITICAL - Enables automation ecosystem
**Effort:** 1 week
**Dependencies:** Database Schema Enhancements
**Competitive Impact:** ⭐⭐⭐⭐⭐

**Why This Matters:**
Webhooks enable real-time integrations with Zapier, Make, custom apps, and internal workflows. Without webhooks, BookMe is isolated.

**Webhook Events:**
- `BOOKING_CREATED`
- `BOOKING_CANCELLED`
- `BOOKING_RESCHEDULED`
- `BOOKING_REJECTED`
- `BOOKING_CONFIRMED`
- `BOOKING_PAID`
- `BOOKING_PAYMENT_FAILED`
- `BOOKING_NO_SHOW`
- `FORM_SUBMITTED`
- `MEETING_STARTED`
- `MEETING_ENDED`

**Implementation:**

```typescript
// /src/lib/webhooks/webhook-manager.ts
export class WebhookManager {
  async trigger(event: WebhookEvent, payload: any) {
    // Find all webhook subscriptions for this event
    const triggers = await prisma.webhookTrigger.findMany({
      where: {
        eventType: event,
        active: true,
        OR: [
          { userId: payload.userId },
          { teamId: payload.teamId },
          { eventTypeId: payload.eventTypeId },
        ],
      },
    });

    // Queue delivery jobs
    for (const trigger of triggers) {
      await webhookQueue.add({
        triggerId: trigger.id,
        payload: payload,
        signature: this.generateSignature(trigger.secret, payload),
      });
    }
  }

  private generateSignature(secret: string, payload: any): string {
    // HMAC-SHA256 signature for verification
  }
}
```

**Queue System (Redis-backed):**
- Retry logic (exponential backoff: 1m, 5m, 15m, 1h, 6h)
- Delivery tracking
- Failure logging
- Manual retry UI

**Files to Create:**
- `/src/lib/webhooks/webhook-manager.ts`
- `/src/lib/webhooks/webhook-queue.ts`
- `/src/app/api/webhooks/route.ts` - CRUD for webhook subscriptions
- `/src/app/hub/webhooks/page.tsx` - Webhook management UI

**Unlocks:**
- Workflow automation system
- Zapier/Make integrations
- Custom integrations
- Platform webhooks for OAuth apps
- Real-time notifications

---

### 1.4 API Architecture Enhancement

**Priority:** 🔴 CRITICAL - Foundation for platform
**Effort:** 2 weeks
**Dependencies:** None
**Competitive Impact:** ⭐⭐⭐⭐⭐

**Why This Matters:**
Current API is ad-hoc Next.js route handlers. Need structured API for mobile apps, integrations, and third-party developers.

**Approach:** Dual API strategy (like Cal.com)
1. **tRPC** - Type-safe internal API for web app
2. **REST API v2** - Public API for external developers

**tRPC Router Structure:**

```typescript
// /src/server/routers/_app.ts
export const appRouter = router({
  viewer: viewerRouter,      // Authenticated procedures
  public: publicRouter,       // Public procedures
});

// /src/server/routers/viewer/_router.ts
export const viewerRouter = router({
  eventTypes: eventTypesRouter,
  bookings: bookingsRouter,
  availability: availabilityRouter,
  teams: teamsRouter,
  workflows: workflowsRouter,
});
```

**REST API v2 (NestJS or Express):**

```
/api/v2/
├─ auth/
│  ├─ POST /login
│  ├─ POST /refresh
│  └─ POST /logout
├─ event-types/
│  ├─ GET    /
│  ├─ POST   /
│  ├─ GET    /:id
│  ├─ PATCH  /:id
│  └─ DELETE /:id
├─ bookings/
│  ├─ GET    /
│  ├─ POST   /
│  ├─ GET    /:id
│  ├─ PATCH  /:id (reschedule)
│  └─ DELETE /:id (cancel)
├─ availability/
│  ├─ GET    /schedules
│  ├─ POST   /schedules
│  └─ GET    /slots?eventTypeId=X&date=Y
├─ webhooks/
│  ├─ GET    /
│  ├─ POST   /
│  └─ DELETE /:id
└─ users/
   ├─ GET    /me
   └─ PATCH  /me
```

**API Key Management:**

```prisma
model ApiKey {
  id          String   @id @default(cuid())
  name        String
  hashedKey   String   @unique
  userId      Int?
  teamId      Int?
  scopes      String[] // ["bookings:read", "bookings:write", etc.]
  expiresAt   DateTime?
  lastUsedAt  DateTime?
  createdAt   DateTime @default(now())
  @@index([hashedKey])
  @@index([userId])
}
```

**Rate Limiting:**
- 100 requests/minute for authenticated users
- 1000 requests/hour for API keys
- Redis-backed sliding window

**Documentation:**
- OpenAPI/Swagger spec auto-generated
- Interactive API docs at `/api/v2/docs`

**Files to Create:**
- `/src/server/routers/` - tRPC routers
- `/src/app/api/v2/` - REST API routes (or separate NestJS app)
- `/src/lib/api-key.ts` - API key utilities
- `/src/lib/rate-limit.ts` - Rate limiting middleware

**Unlocks:**
- Platform OAuth
- Mobile apps
- Third-party integrations
- Public API marketplace
- Better separation of concerns

---

## Phase 2: Core Features (Weeks 5-12)

**Theme:** Essential individual user features to compete with basic Calendly

**Goal:** Reach minimum viable competitor status

### 2.1 Booking Rescheduling

**Priority:** 🟠 HIGH - Most requested feature
**Effort:** 1.5 weeks
**Dependencies:** Database Schema (BookingReference)
**Competitive Impact:** ⭐⭐⭐⭐⭐

**Why This Matters:**
Currently, users must cancel and rebook. This is frustrating and creates gaps in availability.

**Features:**
- Reschedule button on booking details page
- Show available time slots (same logic as initial booking)
- Update booking start/end time
- Update Google Calendar event (not delete + recreate)
- Update Zoom/video meeting if applicable
- Send reschedule emails to attendee and host
- Maintain booking history (store previous times)
- Option to allow/disallow rescheduling past bookings

**Implementation:**

```typescript
// /src/app/api/bookings/[uuid]/reschedule/route.ts
export async function PATCH(
  request: Request,
  { params }: { params: { uuid: string } }
) {
  const { newStartTime, newEndTime } = await request.json();

  // Validate new time slot is available
  // Update booking in database
  // Update Google Calendar event via API
  // Update video meeting if exists
  // Send reschedule notifications
  // Return updated booking
}
```

**UI Components:**
- `/src/components/booking/RescheduleModal.tsx`
- `/src/app/hub/scheduled-events/[uuid]/reschedule/page.tsx`

**Email Templates:**
- Reschedule confirmation (attendee)
- Reschedule notification (host)

**Unlocks:**
- Better user experience
- Reduced cancellations
- Competitive with Calendly

---

### 2.2 Two-Way Google Calendar Sync

**Priority:** 🟠 HIGH - Prevents double-booking
**Effort:** 2 weeks
**Dependencies:** Database Schema, Calendar Cache, Webhook Infrastructure
**Competitive Impact:** ⭐⭐⭐⭐⭐

**Why This Matters:**
Currently only syncs BookMe → Google. Users manually block time in BookMe for Google events. Very error-prone.

**Features:**
- Sync Google Calendar events → BookMe unavailability (already partially implemented)
- Store Google Calendar event IDs in BookingReference
- Delete Google Calendar events when booking cancelled
- Update Google Calendar events when booking rescheduled
- Handle all-day events properly
- Incremental sync using sync tokens
- Webhook renewal cron job (Google webhooks expire)

**Implementation Improvements:**

```typescript
// /src/lib/utils/google-calendar-utils.ts

// Enhanced: Store event ID when creating
export async function createCalendarEvent(booking: Booking) {
  const event = await calendar.events.insert({
    calendarId: 'primary',
    resource: {
      summary: booking.name,
      start: { dateTime: booking.startTime.toISOString() },
      end: { dateTime: booking.endTime.toISOString() },
      attendees: [{ email: booking.email }],
    },
  });

  // NEW: Store event ID
  await prisma.bookingReference.create({
    data: {
      bookingId: booking.id,
      type: 'google_calendar',
      uid: event.data.id!,
      externalCalendarId: 'primary',
    },
  });
}

// NEW: Delete event when booking cancelled
export async function deleteCalendarEvent(booking: Booking) {
  const reference = await prisma.bookingReference.findFirst({
    where: { bookingId: booking.id, type: 'google_calendar' },
  });

  if (reference) {
    await calendar.events.delete({
      calendarId: reference.externalCalendarId,
      eventId: reference.uid,
    });
  }
}

// NEW: Update event when rescheduled
export async function updateCalendarEvent(
  booking: Booking,
  newStartTime: Date,
  newEndTime: Date
) {
  const reference = await prisma.bookingReference.findFirst({
    where: { bookingId: booking.id, type: 'google_calendar' },
  });

  if (reference) {
    await calendar.events.patch({
      calendarId: reference.externalCalendarId,
      eventId: reference.uid,
      resource: {
        start: { dateTime: newStartTime.toISOString() },
        end: { dateTime: newEndTime.toISOString() },
      },
    });
  }
}
```

**Webhook Sync Improvements:**

```typescript
// /src/app/api/webhooks/google-calendar/route.ts

// Handle all event types
export async function POST(request: Request) {
  const channelId = request.headers.get('X-Goog-Channel-ID');

  // Fetch changes using sync token
  const changes = await fetchCalendarChanges(channelId);

  for (const event of changes.items) {
    if (event.status === 'confirmed') {
      // Create or update unavailability
      await upsertUnavailability(event);
    } else if (event.status === 'cancelled') {
      // Remove unavailability
      await removeUnavailability(event.id);
    }
  }
}

// NEW: Handle all-day events
function isAllDayEvent(event: calendar_v3.Schema$Event): boolean {
  return !!event.start?.date; // date field instead of dateTime
}
```

**Unlocks:**
- Accurate availability
- Calendar selection (which calendars to check)
- Multiple calendar support
- Destination calendar selection

---

### 2.3 Multiple Schedules

**Priority:** 🟠 HIGH - Flexibility for different working patterns
**Effort:** 1 week
**Dependencies:** Database Schema (Schedule model)
**Competitive Impact:** ⭐⭐⭐⭐

**Why This Matters:**
Users have different availability for different contexts (e.g., "Office Hours" vs "Weekend Consulting").

**Features:**
- Create unlimited schedules per user
- Name schedules
- Set timezone per schedule
- Mark one as default
- Assign schedule to specific event types
- Clone schedule functionality
- Schedule templates (9-5 weekdays, etc.)

**UI:**
- `/src/app/hub/availability/schedules/page.tsx` - List all schedules
- `/src/app/hub/availability/schedules/[id]/page.tsx` - Edit schedule
- Schedule selector in event type settings

**Migration:**
- Convert existing single availability to default schedule

**Unlocks:**
- Date overrides (tied to specific schedule)
- Per-event-type availability
- Flexible working hours

---

### 2.4 Date Overrides

**Priority:** 🟠 HIGH - Handle exceptions
**Effort:** 1 week
**Dependencies:** Multiple Schedules
**Competitive Impact:** ⭐⭐⭐

**Why This Matters:**
Users need to block specific dates (holidays, vacations) or add availability on normally unavailable days.

**Features:**
- Mark specific dates as unavailable
- Add custom hours for specific dates
- Recurring patterns (e.g., every first Friday)
- Bulk add (upload CSV of holidays)
- Visual calendar to manage overrides

**UI:**
- Calendar view with override indicators
- Click date to add override
- List view of all overrides

**Implementation:**

```typescript
// /src/lib/availability/calculate-slots.ts

export function getAvailableSlots(
  schedule: Schedule,
  date: Date,
  overrides: DateOverride[]
) {
  // Check if date has override
  const override = overrides.find(o => isSameDay(o.date, date));

  if (override) {
    if (!override.available) return []; // Completely unavailable
    if (override.startTime && override.endTime) {
      // Use override times instead of schedule
      return generateSlots(override.startTime, override.endTime);
    }
  }

  // Use schedule times
  return generateSlotsFromSchedule(schedule, date);
}
```

**Unlocks:**
- Accurate availability
- Vacation/holiday handling
- Special event scheduling

---

### 2.5 Custom Booking Fields

**Priority:** 🟠 HIGH - Collect additional information
**Effort:** 1 week
**Dependencies:** Database Schema (EventTypeCustomInput)
**Competitive Impact:** ⭐⭐⭐⭐

**Why This Matters:**
Users need to collect more than just name and email (e.g., phone number, company, project details).

**Field Types:**
- Text (short, single line)
- Long text (textarea)
- Number
- Boolean (checkbox)
- Radio (single choice)
- Select (dropdown)
- Phone number (with validation)

**Features:**
- Add unlimited custom fields per event type
- Mark fields as required/optional
- Field placeholders and help text
- Store responses with booking
- Export responses to CSV

**Implementation:**

```prisma
model BookingFieldResponse {
  id               Int     @id @default(autoincrement())
  bookingId        Int
  booking          Booking @relation(fields: [bookingId], references: [id], onDelete: Cascade)
  customInputId    Int
  customInput      EventTypeCustomInput @relation(fields: [customInputId], references: [id])
  value            String
  @@index([bookingId])
}
```

**UI:**
- Custom field builder in event type settings
- Drag-to-reorder fields
- Field type selector with preview
- Validation rules

**Unlocks:**
- Routing forms (use answers to route)
- Advanced workflows (trigger on field values)
- Data collection for CRM integration

---

### 2.6 Booking Limits

**Priority:** 🟡 MEDIUM - Prevent overwork
**Effort:** 1 week
**Dependencies:** Database Schema
**Competitive Impact:** ⭐⭐⭐

**Why This Matters:**
Users want to limit bookings to prevent burnout and maintain work-life balance.

**Limit Types:**
- Daily booking limit (max X per day)
- Weekly booking limit (max X per week)
- Monthly booking limit
- Duration limit (max X hours per day/week/month)
- Future booking window (max X days in advance)
- Minimum booking notice (at least X hours/days in advance)

**Implementation:**

```typescript
// /src/lib/availability/check-limits.ts

export async function checkBookingLimits(
  eventType: EventType,
  userId: number,
  requestedDate: Date
): Promise<{ allowed: boolean; reason?: string }> {
  if (eventType.daily_events_limit) {
    const bookingsToday = await getBookingsForDate(userId, requestedDate);
    if (bookingsToday.length >= eventType.daily_events_limit) {
      return { allowed: false, reason: 'Daily booking limit reached' };
    }
  }

  // Check other limits...

  return { allowed: true };
}
```

**UI:**
- Limit configuration in event type settings
- Show "X spots left today" on booking page
- Clear messaging when limit reached

**Unlocks:**
- Better capacity management
- Burnout prevention
- Premium tier differentiation (higher limits)

---

### 2.7 Calendar Selection

**Priority:** 🟠 HIGH - Choose which calendars matter
**Effort:** 1 week
**Dependencies:** Two-Way Calendar Sync, Database Schema
**Competitive Impact:** ⭐⭐⭐⭐

**Why This Matters:**
Users have multiple calendars (work, personal, shared). Need to choose which ones to check for conflicts and where to create new events.

**Features:**
- List all calendars from connected accounts
- Select which calendars to check for busy times
- Choose destination calendar for new events
- Per-event-type calendar selection
- Support multiple Google accounts

**UI:**
- Calendar integration settings page
- Checkboxes for each calendar
- Primary calendar indicator
- Test connection button

**Implementation:**

```typescript
// /src/lib/availability/check-conflicts.ts

export async function checkConflicts(
  userId: number,
  startTime: Date,
  endTime: Date
): Promise<boolean> {
  // Get selected calendars
  const selectedCalendars = await prisma.selectedCalendar.findMany({
    where: { userId },
    include: { credential: true },
  });

  // Check each calendar for conflicts
  for (const calendar of selectedCalendars) {
    const events = await fetchCalendarEvents(
      calendar.credential,
      calendar.externalId,
      startTime,
      endTime
    );

    if (events.length > 0) {
      return true; // Conflict found
    }
  }

  return false; // No conflicts
}
```

**Unlocks:**
- Accurate conflict detection
- Multiple calendar support
- Flexible calendar management

---

## Phase 3: Team Features (Weeks 13-24)

**Theme:** Enable team collaboration and distribution

**Goal:** Compete with Calendly Teams

### 3.1 Team Management Foundation

**Priority:** 🔴 CRITICAL - Unlocks all team features
**Effort:** 2 weeks
**Dependencies:** Database Schema, API Architecture
**Competitive Impact:** ⭐⭐⭐⭐⭐

**Features:**
- Create teams
- Team slug for booking pages (`/team/[slug]/[event]`)
- Invite members via email
- Accept/decline invitations
- Remove members
- Team roles (Owner, Admin, Member)
- Role-based permissions
- Team profile page with bio and logo

**Permissions:**
- **Owner:** Full control, delete team
- **Admin:** Manage members, event types, settings
- **Member:** View team, assigned to events

**UI:**
- `/src/app/hub/teams/page.tsx` - List teams
- `/src/app/hub/teams/[id]/page.tsx` - Team dashboard
- `/src/app/hub/teams/[id]/members/page.tsx` - Member management
- `/src/app/hub/teams/[id]/settings/page.tsx` - Team settings

**Unlocks:**
- Team event types
- Round-robin scheduling
- Collective scheduling
- Team workflows
- Team analytics

---

### 3.2 Team Event Types

**Priority:** 🟠 HIGH - Core team feature
**Effort:** 2 weeks
**Dependencies:** Team Management
**Competitive Impact:** ⭐⭐⭐⭐⭐

**Features:**
- Event types owned by team (not individual)
- Assign hosts to event type
- Team branding on booking page
- Show team members on booking page
- Team booking URL: `/team/[teamSlug]/[eventSlug]`
- Host photos and bios

**Implementation:**

```prisma
// Modify EventType model
model EventType {
  // ... existing fields
  teamId  Int?
  team    Team?  @relation(fields: [teamId], references: [id])
  hosts   Host[] // Assigned team members

  @@unique([teamId, slug]) // Team-scoped slugs
}
```

**UI:**
- Team event types list
- Host assignment interface
- Team booking page template

**Unlocks:**
- Round-robin scheduling
- Collective scheduling
- Team calendar

---

### 3.3 Round-Robin Scheduling

**Priority:** 🟠 HIGH - Distribute bookings fairly
**Effort:** 2 weeks
**Dependencies:** Team Event Types
**Competitive Impact:** ⭐⭐⭐⭐⭐

**Why This Matters:**
Teams need to distribute incoming bookings fairly across members. Critical for sales teams, support teams, consulting teams.

**Features:**
- Assign multiple hosts to event type
- Weighted distribution (give some hosts more/less bookings)
- Priority-based assignment (try priority 1 hosts first)
- Check individual host availability
- Track assignment reasons
- Reschedule with same host option
- Exclude hosts temporarily

**Algorithm:**

```typescript
// /src/lib/scheduling/round-robin.ts

export async function selectHost(
  eventType: EventType,
  startTime: Date,
  endTime: Date
): Promise<User | null> {
  const hosts = await prisma.host.findMany({
    where: { eventTypeId: eventType.id },
    include: { user: true },
    orderBy: [{ priority: 'asc' }, { weight: 'desc' }],
  });

  // Get booking counts for each host in last 30 days
  const hostCounts = await getHostBookingCounts(hosts, 30);

  // Calculate target distribution based on weights
  const totalWeight = hosts.reduce((sum, h) => sum + h.weight, 0);

  for (const host of hosts) {
    // Check if host is available
    const available = await checkAvailability(
      host.userId,
      startTime,
      endTime
    );

    if (!available) continue;

    // Check if host is below target booking ratio
    const targetRatio = host.weight / totalWeight;
    const actualRatio = hostCounts[host.userId] / getTotalBookings();

    if (actualRatio < targetRatio) {
      return host.user;
    }
  }

  // If no host below target, return least busy available host
  return getLeastBusyAvailableHost(hosts, startTime, endTime);
}
```

**UI:**
- Host assignment interface (drag-to-reorder priority)
- Weight slider per host
- Booking distribution chart
- "Reschedule with same host" checkbox

**Unlocks:**
- Fair workload distribution
- Sales team use case
- Support team use case

---

### 3.4 Collective Scheduling

**Priority:** 🟡 MEDIUM - All hosts required
**Effort:** 1.5 weeks
**Dependencies:** Team Event Types
**Competitive Impact:** ⭐⭐⭐⭐

**Why This Matters:**
Some meetings require all team members (e.g., panel interviews, team consultations).

**Features:**
- All assigned hosts must be available
- Combined availability calculation
- All hosts added to calendar event
- All hosts receive notifications
- Show all host photos on booking page

**Algorithm:**

```typescript
// /src/lib/scheduling/collective.ts

export async function getCollectiveAvailability(
  eventType: EventType,
  dateRange: DateRange
): Promise<TimeSlot[]> {
  const hosts = await prisma.host.findMany({
    where: { eventTypeId: eventType.id },
    include: { user: true },
  });

  // Get availability for each host
  const hostSlots = await Promise.all(
    hosts.map(host =>
      getAvailableSlots(host.user, eventType, dateRange)
    )
  );

  // Find intersection of all availabilities
  return findIntersection(hostSlots);
}
```

**Unlocks:**
- Panel interviews
- Team consultations
- Multi-person meetings

---

### 3.5 Team Availability

**Priority:** 🟡 MEDIUM - Team-wide schedules
**Effort:** 1 week
**Dependencies:** Team Management, Multiple Schedules
**Competitive Impact:** ⭐⭐⭐

**Features:**
- Define team working hours
- Team holidays
- Override individual schedules for team events
- Team timezone

**Unlocks:**
- Consistent team scheduling
- Holiday management
- Global team coordination

---

## Phase 4: Automation (Weeks 25-32)

**Theme:** Workflow automation and intelligent routing

**Goal:** Compete with Calendly Professional

### 4.1 Workflow Engine

**Priority:** 🔴 CRITICAL - Enables all automation
**Effort:** 3 weeks
**Dependencies:** Webhook Infrastructure
**Competitive Impact:** ⭐⭐⭐⭐⭐

**Workflow Triggers:**
- Before event (X minutes/hours/days before)
- After event (X minutes/hours/days after)
- New booking created
- Booking cancelled
- Booking rescheduled
- Booking confirmed (if requires confirmation)
- Booking rejected
- Booking paid
- Form submitted
- Meeting started
- Meeting ended

**Workflow Actions:**
- Email host
- Email attendee
- Email custom address
- SMS attendee
- SMS custom number
- WhatsApp attendee
- WhatsApp custom number

**Database Models:**

```prisma
model Workflow {
  id          Int              @id @default(autoincrement())
  name        String
  trigger     WorkflowTrigger
  time        Int?             // For time-based triggers
  timeUnit    TimeUnit?        // MINUTE, HOUR, DAY
  userId      Int?
  teamId      Int?
  eventTypeId Int?
  active      Boolean          @default(true)
  steps       WorkflowStep[]
  createdAt   DateTime         @default(now())
  updatedAt   DateTime         @updatedAt
}

model WorkflowStep {
  id              Int              @id @default(autoincrement())
  workflowId      Int
  workflow        Workflow         @relation(fields: [workflowId], references: [id], onDelete: Cascade)
  stepNumber      Int
  action          WorkflowAction
  template        String?          // Email/SMS template
  recipientType   RecipientType
  sendTo          String?          // For custom recipients
  createdAt       DateTime         @default(now())
}

enum WorkflowTrigger {
  BEFORE_EVENT
  AFTER_EVENT
  NEW_BOOKING
  CANCELLED_BOOKING
  RESCHEDULED_BOOKING
  CONFIRMED_BOOKING
  REJECTED_BOOKING
  PAID_BOOKING
  FORM_SUBMITTED
}

enum WorkflowAction {
  EMAIL_HOST
  EMAIL_ATTENDEE
  EMAIL_ADDRESS
  SMS_ATTENDEE
  SMS_NUMBER
  WHATSAPP_ATTENDEE
  WHATSAPP_NUMBER
}

enum TimeUnit {
  MINUTE
  HOUR
  DAY
}

model WorkflowReminder {
  id              Int      @id @default(autoincrement())
  workflowId      Int
  workflow        Workflow @relation(fields: [workflowId], references: [id])
  bookingId       Int
  booking         Booking  @relation(fields: [bookingId], references: [id])
  scheduledAt     DateTime
  status          String   // PENDING, SENT, FAILED
  sentAt          DateTime?
  @@index([scheduledAt, status])
}
```

**Implementation:**

```typescript
// /src/lib/workflows/workflow-engine.ts

export class WorkflowEngine {
  async executeWorkflow(
    workflow: Workflow,
    booking: Booking
  ): Promise<void> {
    for (const step of workflow.steps) {
      await this.executeStep(step, booking);
    }
  }

  private async executeStep(
    step: WorkflowStep,
    booking: Booking
  ): Promise<void> {
    switch (step.action) {
      case 'EMAIL_ATTENDEE':
        await this.sendEmail(
          booking.email,
          this.renderTemplate(step.template, booking)
        );
        break;
      // ... other actions
    }
  }

  private renderTemplate(template: string, booking: Booking): string {
    // Replace {{attendee_name}}, {{event_time}}, etc.
    return template
      .replace('{{attendee_name}}', booking.name)
      .replace('{{event_time}}', formatTime(booking.startTime))
      .replace('{{event_date}}', formatDate(booking.startTime));
  }
}
```

**Template Variables:**
- `{{attendee_name}}`
- `{{attendee_email}}`
- `{{host_name}}`
- `{{event_name}}`
- `{{event_date}}`
- `{{event_time}}`
- `{{event_duration}}`
- `{{booking_url}}`
- `{{reschedule_url}}`
- `{{cancel_url}}`
- `{{meeting_url}}`
- Custom field values: `{{field_company_name}}`

**UI:**
- Visual workflow builder (drag-and-drop)
- Template editor with variable picker
- Workflow testing (send test email)
- Workflow logs (delivery status)

**Cron Job:**
- `/src/app/api/crons/workflow-reminders/route.ts`
- Runs every minute
- Sends time-based workflow reminders

**Unlocks:**
- All automation features
- Routing forms
- Advanced notifications
- Custom workflows

---

### 4.2 Routing Forms

**Priority:** 🟡 MEDIUM - Enterprise feature
**Effort:** 3 weeks
**Dependencies:** Workflow Engine, Custom Booking Fields
**Competitive Impact:** ⭐⭐⭐⭐⭐

**Why This Matters:**
Sales and support teams need to route people to the right person/meeting type based on their needs. This is a major Cal.com enterprise differentiator.

**Features:**
- Visual form builder
- Conditional logic (if answer A, show question B)
- Route to different event types based on answers
- Route to different team members based on answers
- Multi-page forms
- Progress indicator
- Form analytics (completion rate, drop-off points)
- Pre-fill from UTM parameters
- Salesforce lead creation

**Database Models:**

```prisma
model RoutingForm {
  id          Int                @id @default(autoincrement())
  name        String
  description String?
  userId      Int?
  teamId      Int?
  fields      RoutingFormField[]
  routes      RoutingFormRoute[]
  createdAt   DateTime           @default(now())
  updatedAt   DateTime           @updatedAt
}

model RoutingFormField {
  id          Int          @id @default(autoincrement())
  formId      Int
  form        RoutingForm  @relation(fields: [formId], references: [id])
  label       String
  type        String       // text, select, radio, etc.
  required    Boolean
  options     Json?        // For select/radio
  order       Int
  identifier  String       // For routing logic
}

model RoutingFormRoute {
  id            Int         @id @default(autoincrement())
  formId        Int
  form          RoutingForm @relation(fields: [formId], references: [id])
  conditions    Json        // {field: "company_size", operator: ">", value: "50"}
  action        String      // "route_to_event_type", "route_to_user"
  targetId      Int         // Event type ID or user ID
  priority      Int         // Higher priority routes checked first
}

model RoutingFormResponse {
  id          Int      @id @default(autoincrement())
  formId      Int
  responses   Json     // {company_size: "100", industry: "tech"}
  routedTo    Int?     // Event type or user routed to
  bookingId   Int?     // If booking created
  createdAt   DateTime @default(now())
  @@index([formId])
}
```

**Routing Logic:**

```typescript
// /src/lib/routing-forms/router.ts

export async function evaluateRoutes(
  form: RoutingForm,
  responses: Record<string, any>
): Promise<{ eventTypeId?: number; userId?: number }> {
  // Get routes sorted by priority
  const routes = form.routes.sort((a, b) => b.priority - a.priority);

  for (const route of routes) {
    const conditions = route.conditions as Array<{
      field: string;
      operator: string;
      value: any;
    }>;

    // Check if all conditions match
    const allMatch = conditions.every(condition =>
      evaluateCondition(responses[condition.field], condition)
    );

    if (allMatch) {
      return {
        [route.action === 'route_to_event_type'
          ? 'eventTypeId'
          : 'userId']: route.targetId,
      };
    }
  }

  // Default route
  return {};
}

function evaluateCondition(
  value: any,
  condition: { operator: string; value: any }
): boolean {
  switch (condition.operator) {
    case 'equals':
      return value === condition.value;
    case 'contains':
      return value.includes(condition.value);
    case '>':
      return Number(value) > Number(condition.value);
    case '<':
      return Number(value) < Number(condition.value);
    // ... more operators
  }
}
```

**UI:**
- Form builder with drag-and-drop
- Conditional logic editor
- Route configuration interface
- Form preview
- Analytics dashboard

**Unlocks:**
- Lead qualification
- Smart routing
- Sales team efficiency
- Enterprise sales use case

---

### 4.3 Advanced Reminder System

**Priority:** 🟠 HIGH - Reduce no-shows
**Effort:** 1 week
**Dependencies:** Workflow Engine
**Competitive Impact:** ⭐⭐⭐⭐

**Features:**
- Multiple reminders per booking
- Email + SMS reminders
- Custom reminder timing
- Attendee opt-out
- Reminder templates
- No-show tracking

**Pre-built Templates:**
- 1 hour before
- 1 day before
- 1 week before
- 1 hour after (follow-up)

**Implementation uses Workflow Engine with BEFORE_EVENT and AFTER_EVENT triggers**

**Unlocks:**
- Reduced no-shows
- Better attendance rates
- Follow-up automation

---

## Phase 5: Integrations (Weeks 33-48)

**Theme:** Expand integration ecosystem

**Goal:** Compete with Calendly Enterprise

### 5.1 Microsoft Office 365 Calendar

**Priority:** 🟠 HIGH - 40% market share
**Effort:** 2 weeks
**Dependencies:** Two-Way Calendar Sync infrastructure
**Competitive Impact:** ⭐⭐⭐⭐⭐

**Features:**
- OAuth flow for Microsoft accounts
- Two-way calendar sync
- Conflict detection
- Event creation/update/deletion
- Webhook support (Microsoft Graph subscriptions)

**Implementation similar to Google Calendar but using Microsoft Graph API**

---

### 5.2 Zoom Integration

**Priority:** 🟠 HIGH - Most popular video platform
**Effort:** 1 week
**Dependencies:** Database Schema (BookingReference)
**Competitive Impact:** ⭐⭐⭐⭐⭐

**Features:**
- Create Zoom meeting on booking
- Store meeting ID and password
- Include join URL in emails
- Delete meeting on cancellation
- Update meeting on reschedule

---

### 5.3 Stripe Payment Integration

**Priority:** 🟠 HIGH - Monetization
**Effort:** 2-3 weeks
**Dependencies:** Database Schema (Payment model)
**Competitive Impact:** ⭐⭐⭐⭐⭐

**Features:**
- Collect payment on booking
- Payment holds (authorize, charge later)
- Refunds on cancellation
- Multi-currency support
- Subscription billing for paid tiers

---

### 5.4 Zapier Integration

**Priority:** 🟡 MEDIUM - Unlock 1000+ apps
**Effort:** 1 week
**Dependencies:** Webhook Infrastructure
**Competitive Impact:** ⭐⭐⭐⭐⭐

**Features:**
- Webhook delivery to Zapier
- Trigger: New booking, cancelled, rescheduled
- Action: Create booking
- OAuth authentication
- Published Zapier app

---

### 5.5 HubSpot CRM Integration

**Priority:** 🟡 MEDIUM - Sales teams
**Effort:** 2 weeks
**Dependencies:** Webhook Infrastructure, Custom Fields
**Competitive Impact:** ⭐⭐⭐⭐

**Features:**
- Create contacts from bookings
- Create deals/opportunities
- Sync custom field data
- Bi-directional sync

---

## Phase 6: Platform & API (Weeks 49-60)

**Theme:** Enable third-party developers

**Goal:** Platform ecosystem

### 6.1 Public REST API

**Priority:** 🟠 HIGH
**Effort:** 4 weeks
**Dependencies:** API Architecture Enhancement (Phase 1)

Already covered in Phase 1.4

---

### 6.2 OAuth Platform

**Priority:** 🟡 MEDIUM
**Effort:** 3 weeks
**Dependencies:** Public REST API

**Features:**
- OAuth 2.0 authorization code flow
- Access tokens and refresh tokens
- Scoped permissions
- Third-party app directory

---

### 6.3 Enhanced Embeddable Widget

**Priority:** 🟡 MEDIUM
**Effort:** 2 weeks
**Dependencies:** Public API

**Features:**
- React wrapper
- Vue wrapper
- Customizable styling
- Multiple embed modes

---

## Phase 7: Analytics & Insights (Weeks 61-68)

**Theme:** Data-driven decision making

### 7.1 Analytics Dashboard

**Priority:** 🟠 HIGH
**Effort:** 3 weeks
**Dependencies:** Database Views

**Metrics:**
- Booking volume
- Conversion rate
- Popular event types
- Busiest times
- Cancellation rate
- Revenue (if payments enabled)

---

### 7.2 Insights Database

**Priority:** 🟡 MEDIUM
**Effort:** 2 weeks
**Dependencies:** None

**Read-replica database for analytics to avoid slowing down production**

---

### 7.3 UTM Tracking

**Priority:** 🟡 MEDIUM
**Effort:** 1 week

**Track marketing attribution and campaign effectiveness**

---

## Phase 8: Enterprise (Weeks 69-84)

**Theme:** Large organization features

### 8.1 Organizations

**Priority:** 🟡 MEDIUM
**Effort:** 3 weeks
**Dependencies:** Team Management

**Hierarchy: Organizations → Teams → Users**

---

### 8.2 SSO/SAML

**Priority:** 🟡 MEDIUM
**Effort:** 3 weeks
**Dependencies:** Organizations

**Enterprise authentication requirement**

---

### 8.3 RBAC System

**Priority:** 🟡 MEDIUM
**Effort:** 4 weeks
**Dependencies:** Organizations, Teams

**Granular permission system**

---

### 8.4 Advanced Analytics

**Priority:** 🟡 MEDIUM
**Effort:** 2 weeks
**Dependencies:** Analytics Dashboard

**Team performance, executive reporting**

---

## Quick Wins (Parallel to Phase 1)

These can be implemented quickly for immediate user value:

1. **Booking Confirmation Workflow** (3 days)
   - Require manual approval for bookings
   - Send approval/rejection emails

2. **Email Reminder Templates** (2 days)
   - Customizable confirmation email text
   - Custom reminder email text

3. **Booking Notes** (2 days)
   - Add internal notes to bookings
   - Private notes only visible to host

4. **Event Type Duplication** (1 day)
   - Clone existing event types
   - Faster setup for similar events

5. **Booking Search/Filter** (3 days)
   - Search by attendee name, email
   - Filter by date range, status

6. **Calendar Subscription (ICS Feed)** (2 days)
   - Generate ICS feed of bookings
   - Subscribe in external calendar apps

7. **Timezone Display** (1 day)
   - Show times in attendee's timezone on booking page
   - Timezone selector

8. **Pre-defined Booking Questions** (3 days)
   - Phone number (with validation)
   - Company name
   - Meeting purpose
   - Notes/additional information

---

## Timeline Summary

### **Phase 1: Foundation** (Weeks 1-4 / Month 1)
**Goal:** Critical infrastructure
**Deliverables:** Database schema, Calendar cache, Webhooks, API architecture
**Team Size:** 2-3 engineers

### **Phase 2: Core Features** (Weeks 5-12 / Months 2-3)
**Goal:** Minimum viable competitor
**Deliverables:** Rescheduling, Two-way sync, Multiple schedules, Custom fields, Limits
**Milestone:** ✅ Can compete with basic Calendly
**Team Size:** 2-3 engineers

### **Phase 3: Team Features** (Weeks 13-24 / Months 4-6)
**Goal:** Team-ready product
**Deliverables:** Teams, Team events, Round-robin, Collective scheduling
**Milestone:** ✅ Can compete with Calendly Teams, basic Cal.com
**Team Size:** 3-4 engineers

### **Phase 4: Automation** (Weeks 25-32 / Months 7-8)
**Goal:** Automation-enabled platform
**Deliverables:** Workflow engine, Routing forms, Advanced reminders
**Milestone:** ✅ Can compete with Calendly Professional
**Team Size:** 3-4 engineers

### **Phase 5: Integrations** (Weeks 33-48 / Months 9-12)
**Goal:** Full-featured platform
**Deliverables:** Outlook, Zoom, Stripe, Zapier, HubSpot
**Milestone:** ✅ Can compete with Calendly Enterprise, Cal.com Teams
**Team Size:** 4-5 engineers (parallel integration tracks)

### **Phase 6: Platform** (Weeks 49-60 / Months 13-15)
**Goal:** Developer platform
**Deliverables:** Public API, OAuth platform, Enhanced embeds
**Milestone:** ✅ Third-party ecosystem possible
**Team Size:** 2-3 engineers

### **Phase 7: Analytics** (Weeks 61-68 / Months 16-17)
**Goal:** Data-driven insights
**Deliverables:** Analytics dashboard, Insights DB, UTM tracking
**Milestone:** ✅ Business intelligence
**Team Size:** 2 engineers

### **Phase 8: Enterprise** (Weeks 69-84 / Months 18-21)
**Goal:** Enterprise-ready
**Deliverables:** Organizations, SSO, RBAC, Advanced analytics
**Milestone:** ✅ Full Cal.com feature parity
**Team Size:** 3-4 engineers

---

## Competitive Viability Assessment

### After Phase 2 (Month 3): **Minimum Viable Competitor**
**Feature Parity:** ~25% of Cal.com
**Can compete with:** Calendly Free, Calendly Essentials
**Target market:** Individual professionals, freelancers
**Revenue potential:** Freemium model

### After Phase 3 (Month 6): **Team-Ready Product**
**Feature Parity:** ~40% of Cal.com
**Can compete with:** Calendly Teams (basic), Cal.com Free
**Target market:** Small teams (2-10 people), agencies
**Revenue potential:** Team plans ($10-20/user/month)

### After Phase 4 (Month 8): **Automation-Enabled**
**Feature Parity:** ~50% of Cal.com
**Can compete with:** Calendly Professional, Cal.com Pro
**Target market:** Sales teams, support teams, consultants
**Revenue potential:** Professional plans ($25-40/user/month)

### After Phase 5 (Month 12): **Full-Featured Platform**
**Feature Parity:** ~60% of Cal.com
**Can compete with:** Calendly Enterprise (basic), Cal.com Teams
**Target market:** Mid-market companies, enterprises (basic)
**Revenue potential:** Enterprise plans ($50-100/user/month)

### After Phase 8 (Month 21): **Enterprise-Ready**
**Feature Parity:** ~85% of Cal.com
**Can compete with:** Full Cal.com feature set
**Target market:** Large enterprises, platform use cases
**Revenue potential:** Enterprise with custom pricing

---

## Critical Success Metrics

Track these KPIs to measure progress:

### Feature Metrics
- **Feature Parity %**: Currently 5%, Target Q2: 25%, Target Q4: 50%
- **Integration Count**: Currently 1, Target Q4: 10+
- **API Endpoints**: Currently ~10, Target Q3: 50+

### User Metrics
- **Active Users**: Track growth
- **Team Adoption Rate**: % of users creating teams
- **Integration Usage**: % connecting calendars, video, payments
- **Workflow Adoption**: % creating workflows
- **API Usage**: API calls per day

### Business Metrics
- **Revenue per User** (if payments enabled)
- **Conversion Rate**: Free → Paid
- **Churn Rate**: Monthly churn
- **NPS Score**: Net Promoter Score

### Performance Metrics
- **Availability Calculation**: Target <100ms
- **Booking Creation**: Target <500ms
- **Page Load Time**: Target <2s
- **API Response Time**: Target <200ms (p95)

### Quality Metrics
- **Bug Count**: Critical bugs
- **Test Coverage**: Target 80%+
- **Uptime**: Target 99.9%+

---

## Resource Requirements

### Engineering Team
- **Phase 1-2:** 2-3 full-stack engineers
- **Phase 3-5:** 3-5 engineers (scaling up)
- **Phase 6-8:** 2-4 engineers (optimization)

### Specializations Needed
- **Backend:** Database, API, integrations
- **Frontend:** React, UI/UX
- **DevOps:** Infrastructure, deployment, monitoring
- **QA:** Testing, automation

### Infrastructure Costs (Estimated Monthly)
- **Database:** $50-200 (PostgreSQL hosting)
- **Redis:** $20-100 (caching, queues)
- **Email:** $50-500 (Resend, based on volume)
- **SMS:** Variable (credits-based)
- **Hosting:** $100-500 (Vercel or similar)
- **Monitoring:** $50-200 (Sentry, analytics)
- **Total:** $300-1500/month scaling with usage

---

## Recommended Prioritization Strategy

### **Start Here: Phase 1 + Quick Wins**
**Rationale:** Build foundation while delivering immediate value

**Weeks 1-2:** Database schema enhancements
**Weeks 2-3:** Calendar cache + Webhooks (parallel)
**Weeks 3-4:** API architecture
**Throughout:** Implement Quick Wins as fillers

### **Then: Focus on Phase 2-3**
**Rationale:** Reaching team-ready product is most marketable milestone

Phase 2 makes BookMe usable for individuals (Calendly competitor)
Phase 3 unlocks B2B sales (teams are higher revenue)

### **Next: Phases 4-5**
**Rationale:** Differentiation and serious competition

Workflow automation is major differentiator
Integrations expand addressable market significantly

### **Finally: Phases 6-8**
**Rationale:** Platform play and enterprise

Platform features enable ecosystem
Enterprise features needed for large deals

---

## Risks and Mitigation

### Technical Risks

**Risk:** Database migrations break production
**Mitigation:** Thorough testing, rollback plan, zero-downtime migrations

**Risk:** Google Calendar API rate limits
**Mitigation:** Calendar cache system, request batching, exponential backoff

**Risk:** Webhook delivery failures
**Mitigation:** Retry queue with exponential backoff, delivery status tracking

**Risk:** Performance degradation with scale
**Mitigation:** Database indexing, caching strategy, load testing

### Business Risks

**Risk:** Feature parity takes too long
**Mitigation:** Focus on highest-impact features first, MVP approach

**Risk:** Users don't need advanced features
**Mitigation:** User research, analytics, feedback loops

**Risk:** Calendly/Cal.com moves faster
**Mitigation:** Focus on differentiation, specific niches

### Market Risks

**Risk:** Market saturation
**Mitigation:** Find underserved niches, better UX, pricing differentiation

**Risk:** Low switching costs from competitors
**Mitigation:** Import tools, migration guides, onboarding excellence

---

## Next Steps

1. **Validate roadmap with stakeholders**
   - Review priorities
   - Adjust timeline based on resources
   - Get buy-in on MVP scope

2. **Set up project management**
   - Create detailed tickets for Phase 1
   - Establish sprint cadence
   - Define done criteria

3. **Assemble team**
   - Hire/assign engineers
   - Define roles and responsibilities
   - Set up communication channels

4. **Begin Phase 1 implementation**
   - Start with database schema
   - Implement Quick Wins in parallel
   - Set up monitoring and metrics

5. **Establish feedback loops**
   - User testing program
   - Analytics implementation
   - Regular roadmap reviews

---

**Last Updated:** 2025-01-15
**Document Owner:** Product Team
**Review Cadence:** Monthly

**Questions or suggestions?** Open an issue or contact the product team.
