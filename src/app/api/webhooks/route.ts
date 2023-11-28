import { NextResponse } from "next/server";

// utils
import { renewWebhook } from "@/lib/utils/google-calendar-utils";

// errors
import { GoogleError } from "@/lib/errors/google";

interface RequestBody {
    userId: number;
}

// this is for the initial full sync
export async function POST(request: Request) {
    const body: RequestBody = await request.json();
    const { userId } = body;

    try {
        await renewWebhook(userId);

        return NextResponse.json({success: true}, { status: 200 });
    } catch (error) {
        if(error instanceof GoogleError) {
            return NextResponse.json({ errors: 
                { 
                    message: error.message,
                    service: error.service,
                    location: error.location,
                    details: error.details
                }}, { status: error.status });
        }
        return NextResponse.json({ 
            errors: { 
                general: 'Unknown Internal Server Error.' 
            }}, { status: 500 });
    }

}