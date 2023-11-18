import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
// maybe changed this to use uuidv5 instead
import { v4 as uuidv4 } from 'uuid';

// validators and types
import { BackendBookingSchema } from "@/lib/validators/booking";
import { Attendee, Booking, Unavailability } from "@prisma/client";

// update google calendar
import { initializeCalendarForUser } from "@/lib/utils/googleCalendarUtils";

import { format } from 'date-fns';
import { utcToZonedTime } from 'date-fns-tz';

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

const formatDateTimeForGoogleCalendar = (date: Date, timeZone: string): string => {
    // Convert UTC date to the specified timezone
    const zonedTime = utcToZonedTime(date, timeZone);

    // Format the date to RFC3339 (without 'Z' UTC offset)
    return format(zonedTime, "yyyy-MM-dd'T'HH:mm:ssXXX");
};

async function updateExternalCalendars(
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