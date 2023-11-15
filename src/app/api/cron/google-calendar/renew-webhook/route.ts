import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

// utils
import { renewWebhook } from "@/lib/utils/googleCalendarUtils";

export async function GET() {
    const expirationThreshold = new Date();
    expirationThreshold.setDate(expirationThreshold.getDate() + 2); // 2 days from now

    try {
        const webhooks = await prisma.webhook.findMany({
            where: {
                expiration: {
                    lte: expirationThreshold,
                },
            },
        });
    
        for(const webhook of webhooks) {
            const userId = webhook.userId;
            // maybe pass in the original address the webhook used too...?
            await renewWebhook(userId);
        }
        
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