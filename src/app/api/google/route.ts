import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { v4 as uuidv4 } from 'uuid';

// utils
import { createOrUpdateEvents } from "@/lib/utils/googleCalendarUtils";
import { initializeCalendarForUser } from "@/lib/utils/googleCalendarUtils";

interface RequestBody {
    userId: number;
}

// this is for the initial full sync
export async function POST(request: Request) {
    const body: RequestBody = await request.json();
    const { userId } = body;

    try {
        // initialize calendar
        const calendar = await initializeCalendarForUser(userId);

        // create unique webhook id
        const webhookId = uuidv4();

        // create webhook
        const channel = await calendar.events.watch({
            calendarId: 'primary',
            requestBody: {
                id: webhookId,
                type: 'web_hook',
                address: `${process.env.GOOGLE_WEBHOOK_ADDRESS}/api/webhook/google-calendar`,
                token: process.env.GOOGLE_WEBHOOK_TOKEN,
            }
        });
        
        // fetch events, also grabs the sync token
        const events = await calendar.events.list({
            calendarId: 'primary'
          });

        const baseAddress = process.env.VERCEL_ENV === 'preview'
          ? process.env.PREVIEW_GOOGLE_WEBHOOK_ADDRESS
          : process.env.GOOGLE_WEBHOOK_ADDRESS;

        // store webhook
        await prisma.webhook.create({
            data: {
                id: webhookId,
                address: `${baseAddress}/api/webhook/google-calendar`,
                userId: userId,
                resourceId: channel.data.resourceId as string,
                expiration: channel.data.expiration as string,
                syncToken: events.data.nextSyncToken as string, // future webhooks will use this
            }
        });
        
        // create events
        if(events.data.items && events.data.items.length > 0) {
            await createOrUpdateEvents(events, userId);
        }

        return NextResponse.json(events.data.items, { status: 200 });
    } catch (error) {
        if(error instanceof Error) {
            console.error(error);
            if (error.message === 'Google credentials not found for user.') {
                console.error('Google credentials not found for user.');
                return NextResponse.json({ errors: { general: 'Credentials Error' }}, { status: 404 });
            }
            return NextResponse.json({ errors: { general: 'Internal Server Error.' }}, { status: 500 });
        }
        return NextResponse.json({ errors: { general: 'Unknown Error.' }}, { status: 500 });
    }

}