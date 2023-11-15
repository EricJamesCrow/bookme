import { NextResponse } from "next/server";

export async function GET(request: Request) {
    console.error('Cron job works!')
    return NextResponse.json({message: "Cron job works!"}, { status: 400 });
}