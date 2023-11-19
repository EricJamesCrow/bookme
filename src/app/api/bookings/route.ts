import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
// maybe changed this to use uuidv5 instead
import { v4 as uuidv4 } from 'uuid';

// validators and types
import { BackendBookingSchema } from "@/lib/validators/booking";
import { Attendee, Booking, Unavailability } from "@prisma/client";

// update google calendar
import { updateGoogleCalendar } from "@/lib/utils/googleCalendarUtils";


const doesOverlapWithUnavailability = (
    startTime: string, 
    endTime: string,
    timeZone: string, 
    unavailableTimes: Unavailability[]
    ) => {
    if (unavailableTimes.length === 0) {
        return false;
    }
    const startDateTime = new Date(startTime);
    const endDateTime = new Date(endTime);
    return unavailableTimes.some(unavailable => {
        const unavailableStart = new Date(unavailable.startTime.toLocaleString('en-US', { timeZone }));
        const unavailableEnd = new Date(unavailable.endTime.toLocaleString('en-US', { timeZone }));
        return (startDateTime >= unavailableStart && startDateTime < unavailableEnd) ||
               (endDateTime > unavailableStart && endDateTime <= unavailableEnd);
    });
};

async function updateExternalCalendars(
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

export async function POST(request: Request) {
    const body: unknown = await request.json();
    const validatedBody = BackendBookingSchema.safeParse(body);

    if(!validatedBody.success) {
        let errors = {};
        validatedBody.error.issues.forEach((issue) => {
            errors = {...errors, [issue.path[0]]: issue.message};
        });
        return NextResponse.json({errors: errors}, { status: 422 });
    }

    const { 
        eventTypeId, 
        timeZone,
        startTime, 
        endTime, 
        message, 
        attendees
    } = validatedBody.data;

    try {
        // check if time slot is available
        const event = await prisma.eventType.findUnique({
            where: { id: eventTypeId },
            include: {
                user: {
                    select: {
                        id: true,
                        unavailability: true,
                    },
                },
                },
        });
        if (!event || !event.user) {
            return NextResponse.json({ 
                errors: { 
                    general: 'Event or user who created event does not exist.' 
                }
            }, { status: 404 });
        }
        if (doesOverlapWithUnavailability(startTime, endTime, timeZone, event.user.unavailability)) {
            return NextResponse.json({ 
                errors: { 
                    general: 'Time slot is unavailable.' 
                }
            }, { status: 422 });
        }

        // create unique webhook id
        const bookingUuid = uuidv4();
        // Create the booking along with attendees
        const booking = await prisma.booking.create({
            data: {
                uuid: bookingUuid,
                name: attendees[0].name,
                email: attendees[0].email,
                eventTypeId: eventTypeId,
                startTime: startTime,
                endTime: endTime,
                message: message,
                attendees: {
                    create: attendees.map(attendee => ({
                        name: attendee.name,
                        email: attendee.email,
                        timeZone: timeZone,
                    })),
                },
            },
            include: {
                attendees: true, 
            },
        });
        if(!booking) {
            return NextResponse.json({ 
                errors: { 
                    general: 'Failed to create booking.' 
                }
            }, { status: 500 });
        }

        // update external calendars
        /**
         * TODO:
         * Create function that iterates through all of the event type creator's
         * credentials and updates their calendars with each appropriate function.
         * use switch-case to determine which function to call.
         */
        await updateExternalCalendars(booking, timeZone, event.user.id);

        return NextResponse.json({booking: booking}, { status: 201 });
    } catch (error) {
        console.error(error)
        return NextResponse.json({ 
            errors: { 
                general: 'Internal Server Error.' 
            }
        }, { status: 500 });
    }
}