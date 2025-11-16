# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

BookMe is a Calendly-inspired appointment scheduling platform built with Next.js 14 (App Router). The application features a custom-built calendar interface, Google Calendar integration with two-way sync, and comprehensive authentication using NextAuth.js. This is a functional MVP ready for testing and deployment.

## MVP Status

**Current Completion: ~95%** - Production-ready MVP

### ✅ Completed Core Features:
- User authentication (Credentials + Google OAuth)
- User availability settings UI with time picker
- Event type CRUD operations
- Public booking page with calendar
- Booking creation with conflict detection
- Email confirmations (React Email + Resend)
- Google Calendar integration (one-way: BookMe → Google)
- Scheduled events dashboard with filters (upcoming/past/cancelled)
- Booking cancellation (marks as CANCELLED, preserves history)
- Username uniqueness validation with automatic suffixing
- Comprehensive setup documentation (SETUP.md)

### ⚠️ Known Limitations:
1. **Google Calendar Event Deletion**: Bookings cancelled in BookMe don't delete from Google Calendar (requires storing event IDs)
2. **All-Day Events**: Google Calendar all-day events not fully handled in webhook sync
3. **Booking Rescheduling**: No reschedule UI (would require separate flow)
4. **Profile Settings**: UI exists but backend handlers not connected

### 🚀 Quick Start:
1. Copy `.env.example` to `.env.local` and fill in values
2. Run `npm install` and `npx prisma migrate dev`
3. Run `npm run dev` and visit `http://localhost:3000`
4. See [SETUP.md](SETUP.md) for detailed instructions

## Development Commands

### Setup and Installation
```bash
npm install                    # Install dependencies
npm run postinstall            # Runs prisma generate (no-engine) and husky install
```

### Development
```bash
npm run dev                    # Start development server (Next.js dev)
npm run build                  # Build for production (TypeScript errors ignored)
npm start                      # Start production server
```

### Code Quality
```bash
npm run lint                   # Run ESLint
npm run format                 # Format code with Prettier
npm run ts-error               # Run TypeScript type checking (./node_modules/.bin/tsc)
```

### Database
```bash
npx prisma generate            # Generate Prisma client to node_modules/.prisma/client
npx prisma migrate dev         # Run database migrations (development)
npx prisma migrate deploy      # Run database migrations (production)
npx prisma studio              # Open Prisma Studio GUI
npx prisma db push             # Push schema without migration (dev only)
```

### Testing
```bash
npx cypress open               # Open Cypress test runner
npx cypress run                # Run Cypress tests headless
```

## Environment Variables

The application requires the following environment variables (create `.env.local`):

```bash
# Database
POSTGRES_URL_NON_POOLING       # Direct PostgreSQL connection
PRISMA_ACCELERATE_DATABASE_URL # Pooled connection via Prisma Accelerate

# NextAuth
NEXTAUTH_URL                   # Application URL (e.g., http://localhost:3000)
NEXTAUTH_SECRET                # Secret for session encryption (generate with: openssl rand -base64 32)

# Google OAuth & Calendar API
GOOGLE_CLIENT_ID               # Google OAuth client ID
GOOGLE_CLIENT_SECRET           # Google OAuth client secret
GOOGLE_WEBHOOK_ADDRESS         # Public URL for webhooks (e.g., https://your-domain.com)
GOOGLE_WEBHOOK_TOKEN           # Secret token for webhook validation

# Email (Resend)
RESEND_API_KEY                 # Resend API key for sending emails
```

**Important:** For detailed setup instructions, see [SETUP.md](SETUP.md). For local development with Google Calendar webhooks, use ngrok or similar to expose your local server.

## Architecture Overview

### Application Structure

**Next.js 14 App Router Layout:**
- `/src/app/(auth)/` - Authentication pages (login, signup)
- `/src/app/[username]/[eventType]/` - Public booking pages (dynamic routes)
- `/src/app/hub/` - Protected dashboard and settings
- `/src/app/api/` - API routes for server-side logic

**Key Directories:**
- `/src/components/` - React components (UI, event-type, hub, layout)
- `/src/lib/` - Utilities, validators, types, and error handling
- `/store/` - Zustand global state management (calendar state, user state)
- `/prisma/` - Database schema and migrations

### State Management

**Zustand Store** (`/store/useStore.ts`):
The application uses Zustand with localStorage persistence for client-side state:
- `calendarGeneralSlice` - Calendar UI state (selected dates, view mode)
- `calendarParamsSlice` - URL/query parameter state
- `calendarCookiesSlice` - Cookie-based preferences
- `userSlice` - User-specific client state

This state is persisted in localStorage under the key "bookme".

### Authentication Flow

**NextAuth.js Configuration** (`/src/lib/auth.ts`):
- **Credentials Provider:** Email/password authentication with bcrypt
- **Google Provider:** OAuth with calendar scopes (`https://www.googleapis.com/auth/calendar`)
  - Requests offline access for refresh tokens
  - Handles token refresh in session callback

**Middleware** (`/src/middleware.ts`):
- Protects `/hub/*` routes (requires authentication)
- Redirects authenticated users away from `/login` and `/signup`
- Uses NextAuth session tokens from cookies

### Database Models (Prisma)

**Core Models:**
- `User` - User accounts (supports CREDENTIALS, GOOGLE, MICROSOFT auth providers)
  - Stores username (unique), email (unique), optional providerId for OAuth
- `EventType` - Booking types (duration, availability, scheduling settings)
  - Unique constraint on `(userId, slug)` for clean URLs
  - Configurable buffer times, booking notice windows, guest settings
  - Optional timezone lock and custom availability
  - Supports scheduling types (ROUND_ROBIN, COLLECTIVE, MANAGED)
- `Booking` - Scheduled appointments with attendees
  - Has UUID for public URLs
  - Status enum: ACCEPTED, CANCELLED, PENDING, REJECTED
  - Cancellation preserves history (status update, not deletion)
- `Availability` - User's available time windows (days of week + time ranges)
  - Days stored as Int[] (0-6 for Sun-Sat)
  - Times stored as @db.Time (no date component)
- `Unavailability` - Blocked time slots (synced from Google Calendar)
  - eventId links to Google Calendar event (unique)
  - Stores timezone from Google Calendar
- `Credential` - OAuth credentials (encrypted tokens stored as JSON)
  - Key field stores refresh tokens, access tokens as JSON
- `Webhook` - Google Calendar webhook subscriptions for real-time sync
  - Self-referencing relation tracks renewal chain
  - Expiration field indexed for cron job queries
  - syncToken prevents duplicate event processing
- `Location` - Meeting location details (CONFERENCING, IN_PERSON, PHONE, OTHER)
- `EventTypeCustomInput` - Custom form fields for event types
- `Attendee` - Booking attendee information

**Key Relationships:**
- Users have multiple EventTypes and Availability schedules
- EventTypes can link to specific Availability schedules (or use user's default)
- Bookings reference EventTypes and contain Attendees (cascade delete)
- Unavailability entries are created from Google Calendar events
- All user-related data cascades on user deletion

### Google Calendar Integration

**Two-Way Sync Architecture:**
1. **OAuth Flow:** Requests calendar scope during Google sign-in
2. **Token Management:** Refresh tokens stored in `Credential` model, auto-refreshed in session callback
3. **Webhook System:** Google Calendar push notifications to `/api/webhooks/google-calendar`
4. **Sync Logic:**
   - Bookings created in BookMe → Events added to Google Calendar
   - Events in Google Calendar → `Unavailability` entries (block BookMe slots)
   - Webhook renewal cron job (`/api/crons/google-calendar/renew-webhook`)

**Key Files:**
- `/src/lib/utils/google-auth-utils.ts` - OAuth and token refresh
- `/src/lib/utils/google-calendar-utils.ts` - Calendar API operations, webhook management
- `/src/lib/validators/google-calendar.ts` - Webhook payload validation

### Calendar Logic

**Custom Calendar Implementation:**
The calendar is built from scratch (not using a library) to handle:
- Month/week/day views with timezone conversion
- Drag-to-select time slot UI
- Availability calculation from user schedules + existing bookings + Google Calendar events
- Real-time conflict detection

**Availability Calculation:**
1. Fetch user's `Availability` (working hours by day of week)
2. Filter by EventType-specific availability if set
3. Apply buffer times (`beforeEventBuffer`, `afterEventBuffer`)
4. Check against existing `Booking` records
5. Check against `Unavailability` (Google Calendar blocks)
6. Apply booking notice constraints (`minimumBookingNotice`, `maximumBookingNotice`)

**Timezone Handling:**
- Uses `date-fns-tz` for timezone conversion
- EventTypes can lock to a specific timezone or use attendee's timezone
- Unavailability stores Google Calendar timezone
- Bookings store start/end in UTC, displayed in user's timezone

### Validation

**Zod Schemas** (`/src/lib/validators/`):
All API routes use Zod for type-safe validation:
- `auth.ts` - Login and signup schemas
- `availability.ts` - Availability CRUD
- `booking.ts` - Booking creation
- `event-types.ts` - EventType configuration
- `google-calendar.ts` - Webhook payloads

Pattern: Validate with `.safeParse()`, return 422 with structured errors on failure.

### Error Handling

**Custom Error Classes** (`/src/lib/errors/`):
- `GoogleError` - Google API/OAuth errors with location tracking
- `PrismaError` - Database operation errors
- `CredentialsError` - Authentication failures

Pattern: Throw typed errors with `{ message, status, service, location, details }` payloads.

## Development Patterns

### API Route Structure
```typescript
// Standard pattern for API routes
export async function POST(request: Request) {
  const body = await request.json();
  const validatedBody = Schema.safeParse(body);

  if (!validatedBody.success) {
    // Return 422 with error object
    return NextResponse.json({ errors: {...} }, { status: 422 });
  }

  try {
    // Prisma operations
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    // Handle specific Prisma errors (P2025 = not found)
    return NextResponse.json({ errors: {...} }, { status: 500 });
  }
}
```

### Component Organization
- UI primitives in `/src/components/ui/` (shadcn/ui components)
- Feature components in `/src/components/[feature]/` (event-type, hub, signup, login)
- Layout components in `/src/components/layout/`
- Shared logic in `/src/hooks/` (useCheckUser, eventDetailsContext)

### Date/Time Utilities
Use utilities in `/src/lib/utils/`:
- `calendar-utils.ts` - Date formatting (getDay, formatFullDate, formatSimpleDate)
- `timezone-utils.ts` - Timezone conversion and handling
- `/src/lib/data/timezone-data.ts` - Timezone dropdown data

## Important Notes

### TypeScript Configuration
- TypeScript build errors are currently ignored (`ignoreBuildErrors: true` in next.config.js)
- When making changes, run `npm run ts-error` to check for type issues

### Google Calendar Webhooks
- Webhooks expire and must be renewed (handled by cron job)
- `Webhook` model tracks renewal chain via self-relation
- Sync token prevents duplicate event processing

### Prisma Client
- Custom output path: `../node_modules/.prisma/client` (configured in schema.prisma)
- Always run `npx prisma generate` after schema changes
- Postinstall script runs `prisma generate --no-engine` automatically
- Use `@/lib/prisma` singleton for all database access (imports from custom output path)
- Two database URLs required:
  - `PRISMA_ACCELERATE_DATABASE_URL` (pooled, for queries)
  - `POSTGRES_URL_NON_POOLING` (direct, for migrations)

### Session Management
- NextAuth stores sessions in cookies (`next-auth.session-token`)
- Google OAuth users: tokens refreshed on each session callback
- Credentials users: no token refresh needed

### Booking Flow
1. Public page: `[username]/[eventType]` shows calendar
2. User selects time → navigates to `[username]/[eventType]/booking/[uuid]`
3. Fills details → POST to `/api/bookings`
4. Booking created in DB + Google Calendar event created
5. Confirmation email sent via Resend
6. Redirect to `/confirmed` page

### Routing Patterns
- **Protected routes**: `/hub/*` requires authentication (enforced by middleware)
- **Public booking pages**: `/[username]/[eventType]` - dynamic routes for user bookings
- **Auth pages**: `/(auth)/login`, `/(auth)/signup` - route group prevents layout nesting
- **API routes**: `/api/auth/*` (NextAuth), `/api/bookings`, `/api/availability`, etc.
- **Webhooks**: `/api/webhooks/google-calendar` - public endpoint for Google Calendar push notifications
- **Cron jobs**: `/api/crons/google-calendar/renew-webhook` - webhook renewal automation
- **Default redirect**: `/hub` → `/hub/event-types` (configured in next.config.js)

## Testing

Cypress tests are configured for E2E testing:
- `cypress/e2e/login.cy.ts` - Authentication flows
- `cypress/e2e/booking.cy.ts` - Booking flow

Google OAuth testing requires `cypress-social-logins` plugin.

## Recent MVP Improvements (2025)

The following critical features were implemented to complete the MVP:

### 1. Booking Conflict Detection
- **File**: `/src/app/api/bookings/route.ts`
- **Change**: Added conflict checking against existing bookings (not just unavailability)
- **Impact**: Prevents double-booking the same time slot

### 2. Availability Settings UI
- **File**: `/src/app/hub/availability/page.tsx`
- **Change**: Complete availability management interface with day selector and time pickers
- **Impact**: Users can now configure their working hours directly

### 3. Username Uniqueness
- **Files**: `/src/app/api/user/route.ts`, `/src/app/api/user/username/check/route.ts`
- **Change**: Automatic username generation with numeric suffixes to ensure uniqueness
- **Impact**: No more username conflicts during signup

### 4. Scheduled Events Dashboard
- **File**: `/src/app/hub/scheduled-events/page.tsx`
- **Change**: Full booking management UI with filters (upcoming/past/cancelled)
- **Impact**: Users can view and cancel bookings

### 5. Booking Cancellation
- **File**: `/src/app/api/bookings/route.ts` DELETE endpoint
- **Change**: Updates status to CANCELLED instead of deleting (preserves history)
- **Impact**: Better record-keeping, though Google Calendar events remain

### 6. Comprehensive Documentation
- **Files**: `.env.example`, `SETUP.md`
- **Change**: Complete setup guide with step-by-step instructions
- **Impact**: Easy onboarding for new developers

## Known Issues & Future Enhancements

### MVP Limitations:
1. **Google Calendar Event Deletion**: Cancelled bookings don't remove events from Google Calendar
   - **Reason**: Event IDs not stored in database
   - **Solution**: Add `googleCalendarEventId` field to Booking model

2. **All-Day Events**: Not fully handled in Google Calendar webhook sync
   - **Location**: `google-calendar-utils.ts:29`
   - **Impact**: All-day events from Google Calendar may not block availability

3. **TypeScript Errors**: Build errors ignored in next.config.js
   - **Impact**: May hide type issues
   - **Recommendation**: Run `npm run ts-error` regularly

### Future Enhancements (Post-MVP):
- Booking rescheduling flow
- Multiple calendar integrations (Outlook, Apple Calendar)
- Team scheduling features
- Payment integration
- Custom email templates editor
- SMS notifications
- Advanced analytics dashboard
- Webhook monitoring dashboard
