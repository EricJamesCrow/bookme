import prisma from "@/lib/prisma";
import { NextResponse } from 'next/server';

// utils
import { createOrUpdateEvents } from "@/lib/utils/google-calendar-utils";
import { initializeCalendarForUser } from "@/lib/utils/google-calendar-utils";

// validators
import { googleWebhookSchema } from "@/lib/validators/google-calendar";

export async function POST(request: Request) {
    // check if the request has the correct headers
    const headers = {
        xGoogChannelId: request.headers.get('x-goog-channel-id'),
        xGoogChannelToken: request.headers.get('x-goog-channel-token'),
      };
    const validatedHeaders = googleWebhookSchema.safeParse(headers);
    if(!validatedHeaders.success) {
        let errors = {};
        validatedHeaders.error.issues.forEach((issue) => {
            errors = {...errors, [issue.path[0]]: issue.message};
        });
        console.error('Invalid Google webhook headers: ', errors);
        return NextResponse.json({errors: errors}, { status: 422 });
    }
    const { xGoogChannelId, xGoogChannelToken } = validatedHeaders.data;
    
    // check if the request is from google
    if(xGoogChannelToken !== process.env.GOOGLE_WEBHOOK_TOKEN) {
        console.error('Invalid Google webhook token.')
        return NextResponse.json({success: false}, { status: 401 });
    }
    
    try {
        // find which user this webhook belongs to
        const webhook = await prisma.webhook.findUnique({
            where: {
                id: xGoogChannelId,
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
        const { calendar } = await initializeCalendarForUser(userId);
        const events = await calendar.events.list({
            calendarId: 'primary',
            syncToken: webhook.syncToken as string,
          });
        const newSyncToken = events.data.nextSyncToken;
        await prisma.webhook.update({
            where: { id: xGoogChannelId },
            data: { 
                syncToken: newSyncToken,
            },
        });
        
        // create or update events
        if(events.data.items && events.data.items.length > 0) {
            await createOrUpdateEvents(events, userId);
        }  
        
        return NextResponse.json({success: true}, { status: 200 });
    } catch (error) {
        if(error instanceof Error) {
            if (error.message === 'Google credentials not found for user.') {
                console.error('Google credentials not found for user.');
                return NextResponse.json({ errors: { general: 'Credentials Error' }}, { status: 404 });
            }
            console.error(error);
            return NextResponse.json({ errors: { general: 'Internal Server Error.' }}, { status: 500 });
        }
        console.error(error);
        return NextResponse.json({ errors: { general: 'Unknown Error.' }}, { status: 500 });
    }

}
