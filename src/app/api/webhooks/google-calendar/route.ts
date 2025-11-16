/** @format */

import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

// utils
import { createOrUpdateEvents } from "@/lib/utils/google-calendar-utils";
import { initializeCalendarForUser } from "@/lib/utils/google-calendar-utils";

// validators
import { googleWebhookSchema } from "@/lib/validators/google-calendar";

// cache
import {
  writeCacheEvents,
  markEventCancelled,
} from "@/lib/calendar-cache";

export async function POST(request: Request) {
  // check if the request has the correct headers
  const headers = {
    xGoogChannelId: request.headers.get("x-goog-channel-id"),
    xGoogChannelToken: request.headers.get("x-goog-channel-token"),
  };
  const validatedHeaders = googleWebhookSchema.safeParse(headers);
  if (!validatedHeaders.success) {
    let errors = {};
    validatedHeaders.error.issues.forEach((issue) => {
      errors = { ...errors, [issue.path[0]]: issue.message };
    });
    console.error("Invalid Google webhook headers: ", errors);
    return NextResponse.json({ errors: errors }, { status: 422 });
  }
  const { xGoogChannelId, xGoogChannelToken } = validatedHeaders.data;

  // check if the request is from google
  if (xGoogChannelToken !== process.env.GOOGLE_WEBHOOK_TOKEN) {
    console.error("Invalid Google webhook token.");
    return NextResponse.json({ success: false }, { status: 401 });
  }

  try {
    // find which user this webhook belongs to
    const webhook = await prisma.webhook.findUnique({
      where: {
        id: xGoogChannelId,
      },
      include: {
        user: true,
      },
    });

    // if webhook doesn't exist, return 404
    if (!webhook) {
      console.error("Google webhook not found for user.");
      return NextResponse.json({ success: false }, { status: 404 });
    }

    // initialize calendar, fetch events, and update sync token
    const userId = webhook.userId;
    const { calendar } = await initializeCalendarForUser(userId);
    const events = await calendar.events.list({
      calendarId: "primary",
      syncToken: webhook.syncToken as string,
    });
    const newSyncToken = events.data.nextSyncToken;
    await prisma.webhook.update({
      where: { id: xGoogChannelId },
      data: {
        syncToken: newSyncToken,
      },
    });

    // create or update events
    if (events.data.items && events.data.items.length > 0) {
      await createOrUpdateEvents(events, userId);
    }

    // Update cache with webhook events
    await updateCacheFromWebhook(userId, events);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "Google credentials not found for user.") {
        console.error("Google credentials not found for user.");
        return NextResponse.json(
          { errors: { general: "Credentials Error" } },
          { status: 404 },
        );
      }
      console.error(error);
      return NextResponse.json(
        { errors: { general: "Internal Server Error." } },
        { status: 500 },
      );
    }
    console.error(error);
    return NextResponse.json(
      { errors: { general: "Unknown Error." } },
      { status: 500 },
    );
  }
}

/**
 * Update cache with events received from webhook
 */
async function updateCacheFromWebhook(userId: number, events: any) {
  try {
    // Get user's credential
    const credential = await prisma.credential.findFirst({
      where: {
        userId,
        type: "google_calendar",
      },
    });

    if (!credential) {
      console.log(`[Webhook Cache] No credential found for user ${userId}`);
      return;
    }

    const externalId = "primary";
    const eventsToCache = [];

    if (events.data.items) {
      for (const event of events.data.items) {
        // Handle cancelled events
        if (event.status === "cancelled") {
          if (event.id) {
            await markEventCancelled(credential.id, externalId, event.id);
            console.log(`[Webhook Cache] Marked event ${event.id} as cancelled`);
          }
          continue;
        }

        // Skip events without valid times
        if (!event.id || (!event.start?.dateTime && !event.start?.date)) {
          continue;
        }

        // Parse event times
        let startTime: Date;
        let endTime: Date;

        if (event.start?.dateTime) {
          startTime = new Date(event.start.dateTime);
          endTime = new Date(event.end?.dateTime || event.start.dateTime);
        } else if (event.start?.date) {
          // All-day event
          const startDate = new Date(event.start.date);
          const endDate = new Date(event.end?.date || event.start.date);

          startTime = new Date(startDate.setUTCHours(0, 0, 0, 0));
          endTime = new Date(endDate.setUTCHours(23, 59, 59, 999));
        } else {
          continue;
        }

        eventsToCache.push({
          eventId: event.id,
          startTime,
          endTime,
          status: event.status || "confirmed",
        });
      }
    }

    // Write to cache
    if (eventsToCache.length > 0) {
      await writeCacheEvents({
        credentialId: credential.id,
        externalId,
        events: eventsToCache,
        syncToken: events.data.nextSyncToken,
        ttlMs: 10 * 60 * 1000, // 10 minutes TTL
      });
      console.log(`[Webhook Cache] Cached ${eventsToCache.length} events for user ${userId}`);
    }
  } catch (error) {
    console.error(`[Webhook Cache] Error updating cache for user ${userId}:`, error);
    // Don't throw - webhook should succeed even if cache update fails
  }
}
