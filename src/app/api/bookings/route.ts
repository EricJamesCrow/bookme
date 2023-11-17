import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { v4 as uuidv4 } from 'uuid';

// date-fns
import { format } from 'date-fns';
import { utcToZonedTime } from 'date-fns-tz';

// validators and types
import { BackendBookingSchema } from "@/lib/validators/booking";
import { Unavailability } from "@prisma/client";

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
        await prisma.booking.create({
            data: {
                uuid: bookingUuid,
                name: attendees[0].name,
                email: attendees[0].email,
                eventTypeId: eventTypeId,
                startTime: new Date(startTime),
                endTime: new Date(endTime),
                message: message,
                attendees: {
                    create: attendees.map(attendee => ({
                        name: attendee.name,
                        email: attendee.email,
                        timeZone: timeZone,
                    })),
                },
            },
        });
        return NextResponse.json({success: true}, { status: 201 });
    } catch (error) {
        return NextResponse.json({ 
            errors: { 
                general: 'Internal Server Error.' 
            }
        }, { status: 500 });
    }
}