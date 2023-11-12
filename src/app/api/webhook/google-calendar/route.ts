import prisma from "@/lib/prisma";
import { NextResponse } from 'next/server';
import { google } from 'googleapis';

interface KeyJson {
    accessToken: string;
    refreshToken: string;
    accessTokenExpires: number;
    scope: string;
    tokenType: string;
    idToken: string;
}

export async function POST(request: Request) {
    try {
        const token = request.headers.get('x-goog-channel-token');
        if(token !== process.env.GOOGLE_WEBHOOK_TOKEN) {
            return NextResponse.json({success: false});
        }
        const channelId = request.headers.get('x-goog-channel-id');

        const webhook = await prisma.webhook.findUnique({
            where: {
                id: channelId as string,
            },
            include: {
                user: true,
            }
        });

        const credentials = await prisma.credential.findUnique({
            where: {
                userId: webhook?.userId,
            }
        });

        const userId = webhook?.userId as number;
    
        const key = credentials?.key as unknown as KeyJson;

        const auth = new google.auth.OAuth2(
            process.env.GOOGLE_CLIENT_ID,
            process.env.GOOGLE_CLIENT_SECRET,
            process.env.NEXTAUTH_URL);
        
        auth.setCredentials({ 
            access_token: key.accessToken, 
            refresh_token: key.refreshToken, 
            expiry_date: key.accessTokenExpires 
        });

        const calendar = google.calendar({ version: 'v3', auth });

        const events = await calendar.events.list({
            calendarId: 'primary',
            syncToken: webhook?.syncToken as string,
          });
        
        // refresh access token if needed
        const currentTokens = auth.credentials;
        if (currentTokens.access_token !== key.accessToken) {
            await prisma.credential.update({
                where: { userId: userId },
                data: { 
                    key: {
                        ...key,
                        accessToken: currentTokens.access_token,
                        accessTokenExpires: currentTokens.expiry_date,
                        refreshToken: currentTokens.refresh_token || key.refreshToken,
                    },
                },
            });
        }

        const newSyncToken = events.data.nextSyncToken;
        await prisma.webhook.update({
            where: { id: channelId as string },
            data: { 
                syncToken: newSyncToken as string,
            },
        });
        
        // need to add in logic for when events are deleted
        if(events.data.items && events.data.items.length > 0) {
            for (const event of events.data.items) {
                if (event.status === 'confirmed') {
                    await prisma.unavailability.upsert({
                        where: { eventId: event.id as string},
                        update: {
                            startTime: event.start?.dateTime as string,
                            endTime: event.end?.dateTime as string,
                            timeZone: event.start?.timeZone as string,
                            userId: userId,
                        },
                        create: {
                            eventId: event.id as string,
                            startTime: event.start?.dateTime as string,
                            endTime: event.end?.dateTime as string,
                            timeZone: event.start?.timeZone as string,
                            userId: userId,
                        },
                    });
                } else if (event.status === 'cancelled') {
                    await prisma.unavailability.delete({
                        where: { eventId: event.id as string},
                    });
                }
            }
        }  
        return NextResponse.json({success: true});
    } catch (error) {
        return NextResponse.json({success: false});
    }

}
