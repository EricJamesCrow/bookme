import { google } from 'googleapis';
import prisma from "@/lib/prisma";
import { Credential } from '@prisma/client';
import { initGoogleAuthWithRefresh } from "@/lib/utils/googleAuthUtils";

// types
import { Key } from "@/lib/types/google";

export async function createGoogleCalendar(credentials: Credential, key: Key) {
    const auth = await initGoogleAuthWithRefresh(credentials, key);
    return google.calendar({ version: 'v3', auth })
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