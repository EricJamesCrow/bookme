import { google } from 'googleapis';
import prisma from "@/lib/prisma";
import { Attendee, Booking, Credential } from '@prisma/client';
import { initGoogleAuthWithRefresh } from "@/lib/utils/googleAuthUtils";
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';
import { utcToZonedTime } from 'date-fns-tz';

// types
import { Key } from "@/lib/types/google";

export async function createGoogleCalendar(credentials: Credential, key: Key) {
    const auth = await initGoogleAuthWithRefresh(credentials, key);
    const calendar = google.calendar({ version: 'v3', auth })
    return { auth, calendar }
}

export async function createOrUpdateEvents(events: any, userId: number) {
    // TODO: need to handle all day events
    for (const event of events.data.items) {
        if (event.status === 'confirmed') {
            await prisma.unavailability.upsert({
                where: { eventId: event.id as string},
                update: {
                    startTime: event.start?.dateTime as string,
                    endTime: event.end?.dateTime as string,
                    timeZone: event.start?.timeZone as string,
                    userId: userId,
                },
                create: {
                    eventId: event.id as string,
                    startTime: event.start?.dateTime as string,
                    endTime: event.end?.dateTime as string,
                    timeZone: event.start?.timeZone as string,
                    userId: userId,
                },
            });
        } else if (event.status === 'cancelled') {
            await prisma.unavailability.delete({
                where: { eventId: event.id as string},
            });
        }
    }
}

export async function fetchUserGoogleCredentials(userId: number) {
    const userWithGoogleCredential = await prisma.user.findUnique({
        where: {
            id: userId,
        },
        include: {
            credentials: {
                where: { 
                    type: "GOOGLE" 
                },
                take: 1, 
            },
        },
    });

    if (!userWithGoogleCredential || userWithGoogleCredential.credentials.length === 0) {
        return { credentials: null, key: null, userWithGoogleCredential: null };
    }

    const credentials = userWithGoogleCredential.credentials[0];

    const key = credentials.key as unknown as Key;

    return { credentials, key, userWithGoogleCredential };
}

export async function initializeCalendarForUser(userId: number) {
    const { credentials, key, userWithGoogleCredential } = await fetchUserGoogleCredentials(userId);
    if (!credentials || !key || !userWithGoogleCredential) {
        throw new Error('Google credentials not found for user.');
    }
    return createGoogleCalendar(credentials, key);
}

export async function renewWebhook(userId: number) {
    // initialize calendar
    const { calendar } = await initializeCalendarForUser(userId);

    // create unique webhook id
    const webhookId = uuidv4();

    let channel;
    try {
        // create unique webhook id
        const webhookId = uuidv4();

        // create webhook
        channel = await calendar.events.watch({
            calendarId: 'primary',
            requestBody: {
                id: webhookId,
                type: 'web_hook',
                address: `${process.env.GOOGLE_WEBHOOK_ADDRESS}/api/webhooks/google-calendar`,
                token: process.env.GOOGLE_WEBHOOK_TOKEN,
            }
        });

        if (!channel || !channel.data.resourceId || !channel.data.expiration) {
            throw new Error('Google was unable to create the webhook.');
        }
    } catch (error: any) {
        console.error('Error creating webhook:', error.message);
        throw new Error('Failed to create webhook.');
    }
    
    // fetch events, also grabs the sync token
    const events = await calendar.events.list({
        calendarId: 'primary'
        });
        

    const expirationDate = new Date(parseInt(channel.data.expiration));

    // store webhook
    await prisma.webhook.create({
        data: {
            id: webhookId,
            address: `${process.env.GOOGLE_WEBHOOK_ADDRESS}/api/webhooks/google-calendar`,
            userId: userId,
            resourceId: channel.data.resourceId,
            expiration: expirationDate,
            syncToken: events.data.nextSyncToken, // future webhooks will use this
        }
    });
    
    // create events
    if(events.data.items && events.data.items.length > 0) {
        await createOrUpdateEvents(events, userId);
    }
}

const formatDateTimeForGoogleCalendar = (date: Date, timeZone: string): string => {
    // Convert UTC date to the specified timezone
    const zonedTime = utcToZonedTime(date, timeZone);

    // Format the date to RFC3339 (without 'Z' UTC offset)
    return format(zonedTime, "yyyy-MM-dd'T'HH:mm:ssXXX");
};

export async function updateGoogleCalendar(
    booking: Booking & { 
        attendees: Attendee[] 
    }, 
    timeZone: string, 
    userId: number) {
    // just updates google calendar for now
    const { auth, calendar } = await initializeCalendarForUser(userId);
    
    const event = {
        summary: booking.name, 
        description: booking.message,
        start: {
            dateTime: formatDateTimeForGoogleCalendar(booking.startTime, timeZone),
            timeZone: timeZone, 
        },
        end: {
            dateTime: formatDateTimeForGoogleCalendar(booking.endTime, timeZone),
            timeZone: timeZone,
        },
        attendees: booking.attendees.map(attendee => ({
            email: attendee.email,
        })),
    };

    calendar.events.insert({
        auth: auth,
        calendarId: 'primary',
        requestBody: event,
    }, function(err: any) {
        if (err) {
          console.log('There was an error contacting the Calendar service: ' + err);
          return;
        }
        console.log('Event created');
      });
}