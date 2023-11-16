import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

// validators and types
import { BookingSchema } from "@/lib/validators/booking";

export async function POST(request: Request) {
    const body: unknown = await request.json();

    const validatedBody = BookingSchema.safeParse(body);

    if(!validatedBody.success) {
        let errors = {};
        validatedBody.error.issues.forEach((issue) => {
            errors = {...errors, [issue.path[0]]: issue.message};
        });
        return NextResponse.json({errors: errors}, { status: 422 });
    }

    const date = request.headers.get('date');
    const startTime = request.headers.get('start-time');

    const { name, email, message, guestEmails } = validatedBody.data;

    try {
        console.log(name, email, message, guestEmails);
        return NextResponse.json({success: true}, { status: 201 });
    } catch (error) {
        return NextResponse.json({ errors: { general: 'Internal Server Error.' }}, { status: 500 });
    }
}