import prisma from "@/lib/prisma";

// update google calendar
import { updateGoogleCalendar } from "@/lib/utils/google-calendar-utils";

// types
import { Attendee, Booking } from "@prisma/client";

// errors
import { GoogleError }  from "@/lib/errors/google";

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
        if (!credentials) {
            return;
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
    } catch (error) {
        if (error instanceof GoogleError) {
            throw error;
        }
        console.log(error);
    }
}