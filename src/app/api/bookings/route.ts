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
        name, 
        email, 
        eventTypeId, 
        startTime, 
        endTime, 
        message, 
        attendees
    } = validatedBody.data;

    try {
        // create unique webhook id
        const bookingUuid = uuidv4();
        const booking = await prisma.booking.create({
            data: {
                uuid: bookingUuid,
                name: name,
                email: email,
                eventTypeId: eventTypeId,
                startTime: startTime,
                endTime: endTime,
                message: message,
            },
        });
        return NextResponse.json({success: true}, { status: 201 });
    } catch (error) {
        return NextResponse.json({ errors: { general: 'Internal Server Error.' }}, { status: 500 });
    }
}