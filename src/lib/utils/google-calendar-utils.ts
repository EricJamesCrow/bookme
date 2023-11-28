import { google } from 'googleapis';
import prisma from "@/lib/prisma";
import { Attendee, Booking, Credential } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';
import { utcToZonedTime } from 'date-fns-tz';

// utils
import { fetchUserGoogleCredentials, initGoogleAuthWithRefresh } from "@/lib/utils/google-auth-utils";

// types
import { Key } from "@/lib/types/google";

// errors
import { GoogleError, GoogleErrorPayload }  from "@/lib/errors/google";

async function createGoogleCalendar(credentials: Credential, key: Key) {
    const auth = await initGoogleAuthWithRefresh(credentials, key);
    const calendar = google.calendar({ version: 'v3', auth })
    return { auth, calendar }
}

async function createOrUpdateEvents(events: any, userId: number) {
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

async function initializeCalendarForUser(userId: number) {
    let credentials, key, userWithGoogleCredential;

    try {
        ({ credentials, key, userWithGoogleCredential } = await fetchUserGoogleCredentials(userId));

        if (!credentials || !key || !userWithGoogleCredential) {
            const errorResponse: GoogleErrorPayload = {
                message: 'Google credentials not found for user.',
                status: 404,
                service: 'Google Calendar',
                location: '@lib/utils/googleCalendarUtils.ts, Line 89, initializeCalendarForUser()',
                details: 'Credentials, key, or userWithGoogleCredential is null.',
            }
            throw new GoogleError(errorResponse);
        }
    } catch (error) {
        if (error instanceof GoogleError) {
            throw error;
        } else {
            console.error(error);
            const errorResponse: GoogleErrorPayload = {
                message: 'Error fetching user Google credentials.',
                status: 500,
                service: 'Google Calendar',
                location: '@lib/utils/googleCalendarUtils.ts, Line 103, initializeCalendarForUser()',
                details: error,
            }
            throw new GoogleError(errorResponse);
        }
    }

    return createGoogleCalendar(credentials, key);
}


async function renewWebhook(userId: number, createdByCron: boolean = false) {
    try {
        // initialize calendar
        const { calendar } = await initializeCalendarForUser(userId);
        // create unique webhook id
        const webhookId = uuidv4();
        // create webhook
        const channel = await calendar.events.watch({
            calendarId: 'primary',
            requestBody: {
                id: webhookId,
                type: 'web_hook',
                address: `${process.env.GOOGLE_WEBHOOK_ADDRESS}/api/webhooks/google-calendar`,
                token: process.env.GOOGLE_WEBHOOK_TOKEN,
            }
        });

        if (!channel) {
            const errorResponse: GoogleErrorPayload = {
                message: 'Failed to create webhook.',
                status: 401,
                service: 'Google Calendar',
                location: '@lib/utils/googleCalendarUtils.ts, Line 136, renewWebhook()',
                details: 'Failed to create channel for webhook. Channel is null.',
            }
            throw new GoogleError(errorResponse);
        }

        const resourceId = channel.data.resourceId;
        const expiration = channel.data.expiration;

        if (!resourceId || !expiration) {
            const errorResponse: GoogleErrorPayload = {
                message: 'Failed to create webhook.',
                status: 401,
                service: 'Google Calendar',
                location: '@lib/utils/googleCalendarUtils.ts, Line 147, renewWebhook()',
                details: `resouceId: ${resourceId} or expiration: ${expiration} is null.`,
            }
            throw new GoogleError(errorResponse);
        }
        
        // fetch events, also grabs the sync token
        const events = await calendar.events.list({
            calendarId: 'primary'
            });
            

        const expirationDate = new Date(parseInt(expiration));

        // store webhook
        await prisma.webhook.create({
            data: {
                id: webhookId,
                address: `${process.env.GOOGLE_WEBHOOK_ADDRESS}/api/webhooks/google-calendar`,
                userId: userId,
                resourceId: resourceId,
                expiration: expirationDate,
                syncToken: events.data.nextSyncToken, // future webhooks will use this
                createdByCron: createdByCron,
            }
        });
        
        // create events
        if(events.data.items && events.data.items.length > 0) {
            await createOrUpdateEvents(events, userId);
        }
    } catch (error) {
        if (error instanceof GoogleError) {
            throw error;
        } else {
            const errorResponse: GoogleErrorPayload = {
                message: 'Failed to create webhook.',
                status: 400,
                service: 'Google Calendar',
                location: '@lib/utils/googleCalendarUtils.ts, Line 188, renewWebhook()',
                details: error,
            }
            throw new GoogleError(errorResponse);
        }
    }
}

const formatDateTimeForGoogleCalendar = (date: Date): string => {
    // Convert UTC date to the specified timezone
    const zonedTime = utcToZonedTime(date, "UTC");

    // Format the date to RFC3339 (without 'Z' UTC offset)
    return format(zonedTime, "yyyy-MM-dd'T'HH:mm:ssXXX");
};

async function updateGoogleCalendar(
    booking: Booking & { 
        attendees: Attendee[] 
    }, 
    timeZone: string, 
    userId: number) {
    try {
        // just updates google calendar for now
        const { auth, calendar } = await initializeCalendarForUser(userId);
        
        const event = {
            summary: booking.name, 
            description: booking.message,
            start: {
                dateTime: formatDateTimeForGoogleCalendar(booking.startTime),
                timeZone: timeZone, 
            },
            end: {
                dateTime: formatDateTimeForGoogleCalendar(booking.endTime),
                timeZone: timeZone,
            },
            attendees: booking.attendees.map(attendee => ({
                email: attendee.email,
            })),
        };

        const events = await calendar.events.insert({
            auth: auth,
            calendarId: 'primary',
            requestBody: event,
        });
        if(!events) {
            const errorResponse: GoogleErrorPayload = {
                message: 'Error updating Google Calendar.',
                status: 500,
                service: 'Google Calendar',
                location: '@lib/utils/googleCalendarUtils.ts, updateGoogleCalendar()',
                details: 'Events is null.',
            }
            throw new GoogleError(errorResponse);
        }
    } catch (error) {
        if (error instanceof GoogleError) {
            throw error;
        } else {
            console.error(error);
            const errorResponse: GoogleErrorPayload = {
                message: 'Error updating Google Calendar.',
                status: 500,
                service: 'Google Calendar',
                location: '@lib/utils/googleCalendarUtils.ts, updateGoogleCalendar()',
                details: error,
            }
            throw new GoogleError(errorResponse);
        }
    }
}

export { 
    createGoogleCalendar, 
    createOrUpdateEvents, 
    initializeCalendarForUser,
    renewWebhook,
    updateGoogleCalendar
}