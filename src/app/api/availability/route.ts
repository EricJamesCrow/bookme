import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

// validators
import { AvailabilitySchema } from "@/lib/validators/availability";

export async function POST(request: Request) {
    const body: unknown = await request.json();

    const validatedBody = AvailabilitySchema.safeParse(body);

    if(!validatedBody.success) {
        let errors = {};
        validatedBody.error.issues.forEach((issue) => {
            errors = {...errors, [issue.path[0]]: issue.message};
        });
        return NextResponse.json({errors: errors}, { status: 400 });
    }

    const { userId, days, startTime, endTime } = validatedBody.data;

    try {
        const availability = await prisma.availability.create({
            data: {
                userId,
                days,
                startTime,
                endTime,
            }
        })

        return NextResponse.json(availability, { status: 201 });
    } catch (error) {
        return NextResponse.json({ errors: { general: 'Internal Server Error.' }}, { status: 500 });
    }
}