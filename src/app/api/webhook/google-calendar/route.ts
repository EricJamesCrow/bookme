import prisma from "@/lib/prisma";
import { NextResponse } from 'next/server';

// utils
import { createOrUpdateEvents } from "@/lib/utils/googleCalendarUtils";
import { createGoogleCalendar, fetchUserGoogleCredentials } from "@/lib/utils/googleCalendarUtils";

export async function POST(request: Request) {
    // check if the request is from google
    if(request.headers.get('x-goog-channel-token') !== process.env.GOOGLE_WEBHOOK_TOKEN) {
        return NextResponse.json({success: false}, { status: 401 });
    }
    
    try {
        // find which user this webhook belongs to
        const channelId = request.headers.get('x-goog-channel-id');
        const webhook = await prisma.webhook.findUnique({
            where: {
                id: channelId as string,
            },
            include: {
                user: true,
            }
        });
        // if webhook doesn't exist, return 404
        if(!webhook) {
            return NextResponse.json({success: false}, { status: 404 });
        }
        // 
        const userId = webhook.userId;
        const { 
            credentials, 
            key, 
            userWithGoogleCredential
        } = await fetchUserGoogleCredentials(userId);

        if(!credentials || !key || !userWithGoogleCredential) {
            return NextResponse.json({success: false}, { status: 404 });
        }

        // initialize calendar, get events, update sync token
        const calendar = await createGoogleCalendar(credentials, key);
        const events = await calendar.events.list({
            calendarId: 'primary',
            syncToken: webhook.syncToken as string,
          });
        const newSyncToken = events.data.nextSyncToken;
        await prisma.webhook.update({
            where: { id: channelId as string },
            data: { 
                syncToken: newSyncToken as string,
            },
        });
        
        if(events.data.items && events.data.items.length > 0) {
            await createOrUpdateEvents(events, userId);
        }  

        return NextResponse.json({success: true}, { status: 200 });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ errors: { general: 'Internal Server Error.' }}, { status: 500 });
    }

}
