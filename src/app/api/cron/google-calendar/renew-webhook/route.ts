import { NextResponse } from "next/server";

export async function GET() {
    console.log('Cron job works!')
    return NextResponse.json({message: "Cron job works!"});
}