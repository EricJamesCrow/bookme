import prisma from "@/lib/prisma";

// update google calendar
import { updateGoogleCalendar } from "@/lib/utils/google-calendar-utils";

// types
import { Attendee, Booking } from "@prisma/client";

// errors
import { CredentialsError, CredentialsErrorPayload } from "@/lib/errors/credentials";
import { GoogleError }  from "@/lib/errors/google";
import { PrismaError, PrismaErrorPayload } from "@/lib/errors/prisma";

export async function updateExternalCalendars(
    booking: Booking & { 
        attendees: Attendee[] 
    }, 
    timeZone: string, 
    userId: number) {
    try {
        const credentials = await prisma.credential.findMany({
            where: {
                userId: userId,
            },
        });
        if (credentials.length === 0) {
            const errorResponse: PrismaErrorPayload = {
                message: 'Credentials not found for user.',
                status: 404,
                service: 'Credentials',
                location: '@lib/utils/credentials-utils.ts, updateExternalCalendars()',
                details: `Credentials not found for user with id: ${userId}.`
            };
            throw new PrismaError(errorResponse);
        }
        for (const credential of credentials) {
            switch (credential.type) {
                case 'GOOGLE':
                    await updateGoogleCalendar(booking, timeZone, userId);
                    break;
                default:
                    break;
            }
        }
        return;
    } catch (error) {
        if (error instanceof GoogleError || error instanceof PrismaError) {
            throw error;
        }
        const errorResponse: CredentialsErrorPayload = {
            message: 'Error updating external calendars.',
            status: 500,
            service: 'Credentials',
            location: '@lib/utils/credentials-utils.ts, updateExternalCalendars()',
            details: error,
        }
        throw new CredentialsError(errorResponse);
    }
}