import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { google } from 'googleapis';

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
        const auth = new google.auth.OAuth2();
        auth.setCredentials({ access_token: key.accessToken });
    
        const calendar = google.calendar({ version: 'v3', auth });
    
        const events = await calendar.events.list({
            calendarId: 'primary',
            timeMin: new Date().toISOString(),
            maxResults: 10,
            singleEvents: true,
            orderBy: 'startTime',
          });
        console.log(events)
        return NextResponse.json(events.data.items, { status: 200 });
    } catch (error) {
        // console.error('Google Calendar API error:', error);
        return NextResponse.json(error, { status: 500 });
        // return NextResponse.json({ errors: { general: 'Internal Server Error.' }}, { status: 500 });
    }

}