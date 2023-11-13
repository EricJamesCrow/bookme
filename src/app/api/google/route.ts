import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { v4 as uuidv4 } from 'uuid';

// utils
import { createOrUpdateEvents } from "@/lib/utils/googleCalendarUtils";
import { createGoogleCalendar, fetchUserGoogleCredentials } from "@/lib/utils/googleCalendarUtils";

interface RequestBody {
    userId: number;
}

// this is for the initial full sync
export async function POST(request: Request) {
    const body: RequestBody = await request.json();
    const { userId } = body;

    const { 
        credentials, 
        key, 
        userWithGoogleCredential
    } = await fetchUserGoogleCredentials(userId);

    if(!credentials || !key || !userWithGoogleCredential) {
        return NextResponse.json({success: false});
    }

    try {
        const calendar = await createGoogleCalendar(credentials, key);

        const webhookId = uuidv4();

        const channel = await calendar.events.watch({
            calendarId: 'primary',
            requestBody: {
                id: webhookId,
                type: 'web_hook',
                address: `${process.env.GOOGLE_WEBHOOK_ADDRESS}/api/webhook/google-calendar`,
                token: process.env.GOOGLE_WEBHOOK_TOKEN,
            }
        });
        
        const events = await calendar.events.list({
            calendarId: 'primary'
          });


        await prisma.webhook.create({
            data: {
                id: webhookId,
                userId: userId,
                resourceId: channel.data.resourceId as string,
                expiration: channel.data.expiration as string,
                syncToken: events.data.nextSyncToken as string,
            }
        });
        
        if(events.data.items && events.data.items.length > 0) {
            await createOrUpdateEvents(events, userId);
        }

        return NextResponse.json(events.data.items, { status: 200 });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ errors: { general: 'Internal Server Error.' }}, { status: 500 });
    }

}