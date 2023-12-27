import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

// utils
import { renewWebhook } from "@/lib/utils/google-calendar-utils";

export async function GET() {
    return NextResponse.json({ message: 'Skipping during build' });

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
            try {
                await renewWebhook(userId, true);
                await prisma.webhook.update({
                    where: {
                        id: webhook.id,
                    },
                    data: {
                        renewed: true,
                    },
                });
            } catch (error) {
                console.error(`Error renewing webhook for user ${userId}:`, error);
            }
        }
        
        return NextResponse.json({success: true}, { status: 200 });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ errors: { general: 'Internal Server Error.' }}, { status: 500 });
    }
}