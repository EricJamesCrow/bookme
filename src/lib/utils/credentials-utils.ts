import prisma from "@/lib/prisma";

// update google calendar
import { updateGoogleCalendar } from "@/lib/utils/google-calendar-utils";

// types
import { Attendee, Booking } from "@prisma/client";

export async function updateExternalCalendars(
    booking: Booking & { 
        attendees: Attendee[] 
    }, 
    timeZone: string, 
    userId: number) {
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
}