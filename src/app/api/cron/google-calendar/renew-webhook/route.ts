import { NextResponse } from "next/server";
import { Logger } from 'next-axiom';

export async function GET(request: Request) {
    const log = new Logger();
    log.info('Cron job works!');
    return NextResponse.json({success: "Cron job works!"}, { status: 200 });
}