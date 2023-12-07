import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

// validators 
import { EventTypesSchema } from "@/lib/validators/event-types";

export async function POST(request: Request) {
    const body: unknown = await request.json();

    const validatedBody = EventTypesSchema.safeParse(body);

    if(!validatedBody.success) {
        let errors = {};
        validatedBody.error.issues.forEach((issue) => {
            errors = {...errors, [issue.path[0]]: issue.message};
        });
        return NextResponse.json({errors: errors}, { status: 422 });
    }

    const { 
        title, 
        slug,
        color,
        locations,
        duration, 
        description,
        hidden, 
        timeZone, 
        availabilityId, 
        periodStartDate, 
        periodEndDate,
        minimumBookingNotice,
        beforeEventBuffer,
        afterEventBuffer,
        disableGuests,
        schedulingType,
        customInputs, 
        userId 
    } = validatedBody.data;

    try {
        const eventType = await prisma.eventType.create({
            data: {
                title,
                slug,
                color,
                locations: {
                    create: locations.map(location => ({
                        type: location.type,
                        details: location.details,
                    })),
                },
                duration,
                description,
                hidden,
                timeZone,
                availabilityId,
                periodStartDate,
                periodEndDate,
                minimumBookingNotice,
                beforeEventBuffer,
                afterEventBuffer,
                disableGuests,
                schedulingType,
                userId,
            }
        })

        return NextResponse.json(eventType, { status: 201 });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ errors: { message: 'Internal Server Error.' }}, { status: 500 });
    }

}