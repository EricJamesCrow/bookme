# BookMe Setup Guide

Complete step-by-step guide to get BookMe running locally and in production.

---

## Prerequisites

- Node.js 18+ installed
- PostgreSQL database (local or cloud)
- Google Cloud Platform account
- Resend account (for emails)

---

## 1. Database Setup

### Option A: Local PostgreSQL

1. Install PostgreSQL locally
2. Create a new database:
   ```bash
   createdb bookme
   ```
3. Get your connection string:
   ```
   postgresql://username:password@localhost:5432/bookme
   ```

### Option B: Cloud PostgreSQL (Recommended)

Choose one of these providers:
- **Vercel Postgres**: [vercel.com/postgres](https://vercel.com/storage/postgres)
- **Neon**: [neon.tech](https://neon.tech)
- **Supabase**: [supabase.com](https://supabase.com)

You'll need two connection strings:
1. **Direct connection** (`POSTGRES_URL_NON_POOLING`) - for migrations
2. **Pooled connection** (`PRISMA_ACCELERATE_DATABASE_URL`) - for queries

---

## 2. Google Cloud Platform Setup

### Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the following APIs:
   - **Google Calendar API**
   - **Google+ API** (for OAuth)

### Configure OAuth Consent Screen

1. Navigate to **APIs & Services** → **OAuth consent screen**
2. Choose **External** user type
3. Fill in required fields:
   - App name: `BookMe`
   - User support email: your email
   - Developer contact: your email
4. Add scopes:
   - `openid`
   - `email`
   - `profile`
   - `https://www.googleapis.com/auth/calendar`
5. Add test users (your email) for development

### Create OAuth Credentials

1. Navigate to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth 2.0 Client ID**
3. Application type: **Web application**
4. Authorized JavaScript origins:
   - `http://localhost:3000` (development)
   - `https://your-production-domain.com` (production)
5. Authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://your-production-domain.com/api/auth/callback/google`
6. Save your **Client ID** and **Client Secret**

---

## 3. Resend Email Service Setup

1. Sign up at [resend.com](https://resend.com)
2. Verify your domain (or use their test domain for development)
3. Create an API key from the dashboard
4. Save your API key

---

## 4. Project Setup

### Clone and Install

```bash
git clone <your-repo-url>
cd bookme
npm install
```

### Environment Variables

1. Copy the example environment file:
   ```bash
   cp .env.example .env.local
   ```

2. Fill in all the variables in `.env.local`:

```env
# Database
POSTGRES_URL_NON_POOLING="your-direct-postgresql-url"
PRISMA_ACCELERATE_DATABASE_URL="your-pooled-postgresql-url"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with: openssl rand -base64 32"

# Google
GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-client-secret"
GOOGLE_WEBHOOK_ADDRESS="https://your-ngrok-url.ngrok.io"  # for local dev
GOOGLE_WEBHOOK_TOKEN="any-random-secret-string"

# Resend
RESEND_API_KEY="re_your_api_key"
```

### Generate NextAuth Secret

```bash
openssl rand -base64 32
```

---

## 5. Database Migration

Run Prisma migrations to set up your database schema:

```bash
npx prisma generate
npx prisma migrate dev
```

If you see errors, make sure your database connection strings are correct.

---

## 6. Local Development with Google Calendar Webhooks

Google Calendar webhooks require a publicly accessible URL. For local development:

### Option A: ngrok (Recommended)

1. Install ngrok: [ngrok.com/download](https://ngrok.com/download)
2. Start ngrok:
   ```bash
   ngrok http 3000
   ```
3. Copy the HTTPS URL (e.g., `https://abc123.ngrok.io`)
4. Update `.env.local`:
   ```env
   GOOGLE_WEBHOOK_ADDRESS="https://abc123.ngrok.io"
   ```

### Option B: Skip Webhooks for Initial Testing

- You can test most features without webhooks
- Google Calendar sync won't work in real-time
- Use this for quick testing only

---

## 7. Run the Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

---

## 8. Create Your First User

1. Go to [http://localhost:3000/signup](http://localhost:3000/signup)
2. Sign up with email and password, OR
3. Sign in with Google (recommended for testing calendar integration)

---

## 9. Test the Application

### Set Your Availability

1. Log in and navigate to **Availability** in the sidebar
2. Select your working days (e.g., Monday-Friday)
3. Set your working hours (e.g., 9:00 AM - 5:00 PM)
4. Click **Save Availability**

### Create an Event Type

1. Navigate to **Event Types**
2. Click **Create New Event Type**
3. Fill in:
   - Title: "30 Minute Meeting"
   - Duration: 30 minutes
   - Description: Optional
4. Save the event type

### Test Booking Flow

1. Copy your booking URL (shown on Event Types page)
   - Format: `http://localhost:3000/your-username/30-minute-meeting`
2. Open in incognito/private window
3. Select an available time slot
4. Fill in attendee details
5. Confirm booking

### Verify Booking

1. Check **Scheduled Events** in your dashboard
2. Check your email for confirmation
3. If using Google OAuth, check your Google Calendar

---

## 10. Production Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Update these variables for production:
   ```env
   NEXTAUTH_URL="https://your-domain.vercel.app"
   GOOGLE_WEBHOOK_ADDRESS="https://your-domain.vercel.app"
   ```
5. Update Google Cloud Console:
   - Add production URL to authorized origins
   - Add production callback URL

### Other Platforms

BookMe can be deployed to any Node.js hosting platform:
- Netlify
- Railway
- Fly.io
- AWS/GCP/Azure

Make sure to:
1. Set all environment variables
2. Run database migrations
3. Update Google OAuth redirect URIs

---

## 11. Common Issues & Troubleshooting

### Database Connection Errors

**Error:** `Can't reach database server`

**Solution:**
- Check your connection strings
- Verify database is running
- Check firewall/network settings
- For cloud databases, verify IP whitelist

### Google OAuth Errors

**Error:** `redirect_uri_mismatch`

**Solution:**
- Verify redirect URI in Google Cloud Console exactly matches your URL
- Include `/api/auth/callback/google` path
- Check for `http` vs `https` mismatch

### Prisma Generate Errors

**Error:** `Error validating datasource 'db': the URL must start with the protocol 'prisma://'`

**Solution:**
- Make sure you're using the correct connection string for each variable
- `PRISMA_ACCELERATE_DATABASE_URL` should start with `prisma://`
- `POSTGRES_URL_NON_POOLING` should start with `postgresql://`

### Webhook Not Working

**Symptoms:** Google Calendar events don't block availability

**Solutions:**
1. Verify `GOOGLE_WEBHOOK_ADDRESS` is publicly accessible
2. Check `GOOGLE_WEBHOOK_TOKEN` matches in Google Cloud
3. Test webhook endpoint: `curl https://your-domain.com/api/webhooks/google-calendar`
4. Check server logs for webhook errors

### Email Not Sending

**Error:** `Failed to send confirmation emails`

**Solution:**
- Verify Resend API key is correct
- Check Resend dashboard for sending limits
- Verify sender email is authorized in Resend

---

## 12. Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint

# Format code
npm run format

# Type checking
npm run ts-error

# Database commands
npx prisma studio          # Open Prisma Studio GUI
npx prisma generate        # Generate Prisma Client
npx prisma migrate dev     # Run migrations (dev)
npx prisma migrate deploy  # Run migrations (production)
npx prisma db push         # Push schema without migration
```

---

## 13. Testing Checklist

Before going to production, test:

- [ ] User signup with email/password
- [ ] User signup with Google OAuth
- [ ] Set availability schedule
- [ ] Create event type
- [ ] Public booking page loads
- [ ] Available time slots show correctly
- [ ] Booking creation works
- [ ] Confirmation emails sent
- [ ] Google Calendar event created (if using Google OAuth)
- [ ] Scheduled Events dashboard shows bookings
- [ ] Cancel booking works
- [ ] Timezone handling correct

---

## 14. Next Steps After Setup

1. **Customize Branding**
   - Update colors in `tailwind.config.js`
   - Add your logo to `/public`

2. **Configure Email Templates**
   - Edit templates in `/src/components/email/`

3. **Set Up Domain**
   - Purchase domain
   - Configure DNS
   - Update all environment variables with production domain

4. **Monitor Performance**
   - Set up error tracking (Sentry, LogRocket)
   - Monitor database performance
   - Check Google Calendar API quotas

---

## Need Help?

- Check the [main README.md](README.md) for project overview
- Review [CLAUDE.md](CLAUDE.md) for codebase architecture
- Open an issue on GitHub for bugs
- Check logs: `npx prisma studio` for database, browser console for frontend errors

---

**You're all set!** BookMe should now be running successfully. Happy scheduling! 🎉
