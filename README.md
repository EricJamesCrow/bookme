# BookMe - Appointment Scheduling Platform

A Calendly-inspired appointment scheduling application built with Next.js. Features a custom-built calendar interface, Google Calendar integration, and comprehensive authentication using NextAuth.

**Tech Stack:** Next.js • NextAuth • Google Calendar API • TypeScript • React

---

## Project Overview

BookMe is a full-featured scheduling platform that allows users to share their availability and let others book appointments. Built to understand the complexities of calendar systems, real-time availability logic, and OAuth integration.

### Core Features

**Custom Calendar Implementation**
- Built calendar UI from scratch (not using a library)
- Month/week/day views with timezone support
- Drag-to-select time slots
- Conflict detection and availability calculation
- Real-time availability updates

**Google Calendar Integration**
- Two-way sync with Google Calendar
- OAuth 2.0 authentication flow
- Automatic event creation in user's Google Calendar
- Conflict checking across platforms
- Timezone handling and conversion

**Authentication System**
- NextAuth.js implementation with multiple providers
- Google OAuth integration
- Protected routes and API endpoints
- Session management
- User profile and settings

**Scheduling Logic**
- Customizable availability windows
- Buffer time between meetings
- Meeting duration presets
- Booking confirmations and notifications
- Time slot management

---

## Technical Implementation

### Calendar Architecture

Built the calendar logic from the ground up to understand date manipulation, timezone handling, and availability algorithms:

```typescript
// Core challenges solved:
- Date/time calculations across timezones
- Availability slot generation from user settings
- Conflict detection with existing events
- Efficient re-rendering on state changes
- Edge cases (DST transitions, month boundaries)
```

### Google Calendar Integration

Implemented OAuth flow and Calendar API integration:

```typescript
// Integration complexity:
- OAuth 2.0 consent and token management
- Google Calendar API (events, availability)
- Webhook handling for calendar updates
- Sync logic to prevent duplicate events
- Error handling for API failures
```

### NextAuth Configuration

Deep dive into authentication patterns:

```typescript
// Auth features implemented:
- Multiple OAuth providers (Google primary)
- JWT session strategy
- Protected API routes middleware
- Database session persistence
- Custom callback logic
```

---

## What I Learned

This project was a deep dive into several complex domains:

**Calendar Systems Are Hard**
- Timezones, DST transitions, edge cases everywhere
- Date manipulation requires careful state management
- User expectations around availability logic are nuanced

**OAuth Flows**
- Understanding authorization vs authentication
- Token refresh logic and expiration handling
- Scopes and permissions management
- Security considerations in OAuth implementations

**NextAuth Patterns**
- Adapter patterns for different auth providers
- Session vs JWT trade-offs
- Callback customization for user flows
- TypeScript typing for auth objects

**Real-Time Availability**
- Calculating available slots from constraints
- Efficient algorithms for conflict detection
- Managing state updates without re-fetching everything

---

## Technical Challenges Solved

**Timezone Complexity**
- User books in their timezone, host sees in theirs
- Google Calendar stores in UTC, display requires conversion
- DST transitions during booking windows

**Availability Algorithm**
- Generate available slots from user constraints (working hours, buffer times, breaks)
- Check against existing calendar events
- Handle edge cases (same-day bookings, last-minute cancellations)

**Two-Way Calendar Sync**
- Events created in BookMe appear in Google Calendar
- Events created in Google Calendar block availability
- Prevented infinite sync loops

**Performance Optimization**
- Memoized availability calculations
- Debounced calendar re-renders
- Efficient date range queries

---

## Architecture Decisions

**Why Build Calendar from Scratch?**
- Learning exercise - wanted to deeply understand calendar logic
- Full control over UX and interactions
- Understanding date/time complexity firsthand

**Why NextAuth?**
- Industry-standard authentication solution
- Built-in OAuth provider support
- Type-safe with TypeScript
- Good documentation and community

**Why Google Calendar?**
- Most widely used calendar platform
- Robust API with good documentation
- OAuth flow representative of real-world integrations

---

## Project Status

This was a learning project focused on mastering calendar systems, OAuth flows, and authentication patterns. While not actively developed, it represents a comprehensive exploration of scheduling application architecture.

The code demonstrates:
- ✅ Custom calendar UI implementation
- ✅ Complex date/time logic and timezone handling
- ✅ Google Calendar API integration
- ✅ OAuth 2.0 authentication flows
- ✅ NextAuth.js patterns and configuration

---

## Technical Stack

```
Frontend:
- Next.js 13+ (App Router)
- React with TypeScript
- Custom calendar components
- Tailwind CSS

Backend:
- Next.js API Routes
- NextAuth.js for authentication
- Google Calendar API integration
- Database (for user data & bookings)

External Services:
- Google OAuth 2.0
- Google Calendar API
- Email notifications
```

---

## Local Development

```bash
# Install dependencies
npm install

# Set up environment variables
# .env.local:
# - GOOGLE_CLIENT_ID
# - GOOGLE_CLIENT_SECRET
# - NEXTAUTH_URL
# - NEXTAUTH_SECRET
# - DATABASE_URL

# Run development server
npm run dev
```

**Note:** Requires Google Cloud Console project with Calendar API enabled and OAuth credentials configured.

---

## Documentation

**[SETUP.md](SETUP.md)** - Complete setup guide for getting BookMe running locally and in production

**[ROADMAP.md](ROADMAP.md)** - Comprehensive feature roadmap to achieve competitive parity with Calendly and Cal.com
- 8-phase, 21-month development plan
- Feature dependency mapping
- Competitive viability milestones
- Resource requirements and cost estimates

**[CLAUDE.md](CLAUDE.md)** - Developer guide for working with the codebase (for AI assistants)

---

## Key Takeaways

**Calendar applications are deceptively complex.** What seems simple (picking a time) involves timezone math, availability algorithms, conflict detection, and careful UX considerations.

**OAuth isn't just "click to login".** Understanding the flow, token management, scope permissions, and security implications taught me how authentication really works at a deeper level.

**NextAuth is powerful but opinionated.** Learning to work within its patterns (rather than fighting them) made authentication much more manageable.

This project gave me production-level understanding of scheduling systems, which has been valuable in subsequent projects requiring calendar features or OAuth integrations.

---

*A learning project demonstrating calendar system architecture, OAuth integration, and complex date/time logic handling.*
