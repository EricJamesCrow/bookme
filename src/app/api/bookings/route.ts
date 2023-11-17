import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { v4 as uuidv4 } from 'uuid';

// validators and types
import { BackendBookingSchema } from "@/lib/validators/booking";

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
        return NextResponse.json({ errors: { general: 'Internal Server Error.' }}, { status: 500 });
    }
}