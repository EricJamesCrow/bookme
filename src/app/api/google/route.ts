import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { google } from 'googleapis';
import { v4 as uuidv4 } from 'uuid';

interface RequestBody {
    userId: number;
}

interface KeyJson {
    accessToken: string;
    refreshToken: string;
    accessTokenExpires: number;
    scope: string;
    tokenType: string;
    idToken: string;
}

interface Unavailability {
    eventId: string;
    startTime: string;
    endTime: string;
    timeZone: string;
    userId: number;
}

export async function POST(request: Request) {
    const body: RequestBody = await request.json();
    const { userId } = body;

    const credentials = await prisma.credential.findUnique({
        where: {
            userId: userId,
        }
    });

    const key = credentials?.key as unknown as KeyJson;

    try {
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

        const webhookId = uuidv4();

        const channel = await calendar.events.watch({
            calendarId: 'primary',
            requestBody: {
                id: webhookId,
                type: 'web_hook',
                address: 'https://68c2-67-170-200-235.ngrok-free.app/api/webhook/google-calendar',
                token: process.env.GOOGLE_WEBHOOK_TOKEN,
            }
        });

        const webhook = await prisma.webhook.create({
            data: {
                id: webhookId,
                userId: userId,
                resourceId: channel.data.resourceId as string,
                expiration: channel.data.expiration as string,
            }
        });
        
        const events = await calendar.events.list({
            calendarId: 'primary',
            timeMin: new Date().toISOString(),
            maxResults: 10,
            singleEvents: true,
            orderBy: 'startTime',
          });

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
        
        if(events.data.items && events.data.items.length > 0) {
            const unavailabilities: Unavailability[] = [];
            events.data.items.forEach((event) => {
                if(event.status === 'confirmed') {
                    unavailabilities.push({
                        eventId: event.id as string,
                        startTime: event.start?.dateTime as string,
                        endTime: event.end?.dateTime as string,
                        timeZone: event.start?.timeZone as string,
                        userId: userId,
                    });
                }
            });
    
            await prisma.unavailability.createMany({
                data: unavailabilities,
                skipDuplicates: true,
            });
        }

        return NextResponse.json(events.data.items, { status: 200 });
    } catch (error) {
        console.error('Google Calendar API error:', error);
        return NextResponse.json({ errors: { general: 'Internal Server Error.' }}, { status: 500 });
    }

}