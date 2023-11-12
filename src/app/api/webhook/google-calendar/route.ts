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
        const channelId = request.headers.get('x-goog-channel-id');
        const resourceId = request.headers.get('x-goog-resource-id');
        const resourceState = request.headers.get('x-goog-resource-state');
        const resourceUri = request.headers.get('x-goog-resource-uri');
        const token = request.headers.get('x-goog-channel-token');
        const expiration = request.headers.get('x-goog-channel-expiration');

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

        const eventDetailsResponse = await calendar.events.get({
            calendarId: 'primary',
            eventId: resourceId as string,
        });
        console.log(eventDetailsResponse.data);
        

        return NextResponse.json({success: true});
    } catch (error) {
        return NextResponse.json({success: false});
    }

}
