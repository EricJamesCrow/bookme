import prisma from "@/lib/prisma";
import { NextResponse } from 'next/server';

// utils
import { createOrUpdateEvents } from "@/lib/utils/googleCalendarUtils";
import { initializeCalendarForUser } from "@/lib/utils/googleCalendarUtils";

// zod
import { z } from 'zod';

const googleWebhookSchema = z.object({
  'x-goog-channel-id': z.string(),
  'x-goog-channel-token': z.string(),
});

export async function POST(request: Request) {
    const headers = {
        'x-goog-channel-id': request.headers.get('x-goog-channel-id'),
        'x-goog-channel-token': request.headers.get('x-goog-channel-token'),
      };

    const validatedHeaders = googleWebhookSchema.safeParse(headers);
    
    if(!validatedHeaders.success) {
        let errors = {};
        validatedHeaders.error.issues.forEach((issue) => {
            errors = {...errors, [issue.path[0]]: issue.message};
        });
        return NextResponse.json({errors: errors}, { status: 422 });
    }
    // check if the request is from google
    if(request.headers.get('x-goog-channel-token') !== process.env.GOOGLE_WEBHOOK_TOKEN) {
        console.error('Invalid Google webhook token.')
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
            console.error('Google webhook not found for user.');
            return NextResponse.json({success: false}, { status: 404 });
        }
        
        // initialize calendar, fetch events, and update sync token
        const userId = webhook.userId;
        const calendar = await initializeCalendarForUser(userId);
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
        
        // create or update events
        if(events.data.items && events.data.items.length > 0) {
            await createOrUpdateEvents(events, userId);
        }  
        
        return NextResponse.json({success: true}, { status: 200 });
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
