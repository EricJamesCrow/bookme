/**
 * GET /api/bookings/:uuid
 *
 * Fetch booking details by UUID (public endpoint for attendees).
 */

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const runtime = "edge";

export async function GET(
  request: NextRequest,
  { params }: { params: { uuid: string } }
) {
  try {
    const { uuid } = params;

    if (!uuid) {
      return NextResponse.json(
        {
          errors: {
            message: "Booking UUID is required",
          },
        },
        { status: 400 }
      );
    }

    // Find booking by UUID with all necessary relations
    const booking = await prisma.booking.findUnique({
      where: {
        uuid: uuid,
      },
      select: {
        id: true,
        uuid: true,
        startTime: true,
        endTime: true,
        status: true,
        message: true,
        userId: true,
        eventType: {
          select: {
            id: true,
            title: true,
            slug: true,
            description: true,
            duration: true,
            color: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            username: true,
          },
        },
        attendees: {
          select: {
            name: true,
            email: true,
            timeZone: true,
          },
        },
      },
    });

    if (!booking) {
      return NextResponse.json(
        {
          errors: {
            message: "Booking not found",
          },
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        booking,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching booking:", error);
    return NextResponse.json(
      {
        errors: {
          message: "Internal server error",
        },
      },
      { status: 500 }
    );
  }
}
