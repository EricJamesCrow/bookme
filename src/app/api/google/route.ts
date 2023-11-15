import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { v4 as uuidv4 } from 'uuid';

// utils
import { renewWebhook } from "@/lib/utils/googleCalendarUtils";

interface RequestBody {
    userId: number;
}

// this is for the initial full sync
export async function POST(request: Request) {
    const body: RequestBody = await request.json();
    const { userId } = body;

    try {
        await renewWebhook(userId);

        return NextResponse.json({success: true}, { status: 200 });
    } catch (error) {
        if(error instanceof Error) {
            if (error.message === 'Google credentials not found for user.') {
                console.error('Google credentials not found for user.');
                return NextResponse.json({ errors: { general: 'Credentials Error' }}, { status: 404 });
            } else if (error.message === 'Google was unable to create the webhook.') {
                console.error('Google was unable to create the webhook.');
                return NextResponse.json({ errors: { general: 'Google Webhook Creation Error' }}, { status: 503 });
            }
            console.error(error);
            return NextResponse.json({ errors: { general: 'Internal Server Error.' }}, { status: 500 });
        }
        console.error(error);
        return NextResponse.json({ errors: { general: 'Unknown Error.' }}, { status: 500 });
    }

}