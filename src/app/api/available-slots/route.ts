/**
 * GET /api/available-slots
 *
 * Fetch available time slots for a given user, event type, and date.
 * This is a public endpoint used by booking and reschedule pages.
 */

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { startOfDay, endOfDay, addMinutes, parseISO } from "date-fns";
import { getBusyTimes } from "@/lib/utils/google-calendar-utils";

export const runtime = "edge";

interface TimeSlot {
  start: Date;
  end: Date;
}

function timeToDecimal(hours: number, minutes: number): number {
  return hours + minutes / 60;
}

function decimalToTime(decimal: number): string {
  const hours = Math.floor(decimal);
  const minutes = Math.round((decimal - hours) * 60);
  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get("userId");
    const eventTypeId = searchParams.get("eventTypeId");
    const dateStr = searchParams.get("date");

    if (!userId || !eventTypeId || !dateStr) {
      return NextResponse.json(
        {
          errors: {
            message: "Missing required parameters: userId, eventTypeId, date",
          },
        },
        { status: 400 }
      );
    }

    // Parse the date
    const date = parseISO(dateStr);
    if (isNaN(date.getTime())) {
      return NextResponse.json(
        {
          errors: {
            message: "Invalid date format. Use YYYY-MM-DD",
          },
        },
        { status: 400 }
      );
    }

    // Fetch event type with availability settings
    const eventType = await prisma.eventType.findUnique({
      where: {
        id: parseInt(eventTypeId),
        userId: parseInt(userId),
      },
      include: {
        availability: true,
      },
    });

    if (!eventType) {
      return NextResponse.json(
        {
          errors: {
            message: "Event type not found",
          },
        },
        { status: 404 }
      );
    }

    // If no specific availability set, fetch user's default availability
    let availability = eventType.availability;
    if (!availability || availability.length === 0) {
      const userAvailability = await prisma.availability.findMany({
        where: {
          userId: parseInt(userId),
        },
      });
      availability = userAvailability;
    }

    if (!availability || availability.length === 0) {
      return NextResponse.json(
        {
          slots: [],
          message: "No availability configured",
        },
        { status: 200 }
      );
    }

    // Get day of week (0 = Sunday, 6 = Saturday)
    const dayOfWeek = date.getDay();

    // Find availability for this day
    const dayAvailability = availability.find((avail) =>
      avail.days.includes(dayOfWeek)
    );

    if (!dayAvailability) {
      return NextResponse.json(
        {
          slots: [],
          message: "No availability on this day",
        },
        { status: 200 }
      );
    }

    // Convert availability times to decimal format
    const startTimeStr = dayAvailability.startTime;
    const endTimeStr = dayAvailability.endTime;

    const [startHour, startMinute] = startTimeStr.split(":").map(Number);
    const [endHour, endMinute] = endTimeStr.split(":").map(Number);

    const startDecimal = timeToDecimal(startHour, startMinute);
    const endDecimal = timeToDecimal(endHour, endMinute);

    // Get busy times from Google Calendar
    const startOfDayDate = startOfDay(date);
    const endOfDayDate = endOfDay(date);

    let busyTimes: TimeSlot[] = [];
    try {
      busyTimes = await getBusyTimes(
        parseInt(userId),
        startOfDayDate,
        endOfDayDate
      );
    } catch (error) {
      console.error("Error fetching busy times:", error);
      // Continue without Google Calendar busy times
    }

    // Get existing bookings for this user on this date
    const bookings = await prisma.booking.findMany({
      where: {
        userId: parseInt(userId),
        startTime: {
          gte: startOfDayDate,
          lte: endOfDayDate,
        },
        status: {
          in: ["ACCEPTED", "PENDING"],
        },
      },
      select: {
        startTime: true,
        endTime: true,
      },
    });

    // Convert bookings to busy times
    const bookingBusyTimes: TimeSlot[] = bookings.map((booking) => ({
      start: booking.startTime,
      end: booking.endTime,
    }));

    // Combine all busy times
    const allBusyTimes = [...busyTimes, ...bookingBusyTimes];

    // Generate time slots
    const slots: string[] = [];
    const increment = eventType.duration / 60; // Convert minutes to hours
    const bufferBefore = (eventType.beforeEventBuffer || 0) / 60;
    const bufferAfter = (eventType.afterEventBuffer || 0) / 60;

    let currentTime = startDecimal;

    while (currentTime + increment <= endDecimal) {
      // Create slot time
      const slotStartTime = new Date(date);
      const slotHour = Math.floor(currentTime);
      const slotMinute = Math.round((currentTime - slotHour) * 60);
      slotStartTime.setHours(slotHour, slotMinute, 0, 0);

      const slotEndTime = addMinutes(slotStartTime, eventType.duration);

      // Check if slot conflicts with busy times (including buffers)
      const slotStartWithBuffer = addMinutes(slotStartTime, -bufferBefore * 60);
      const slotEndWithBuffer = addMinutes(slotEndTime, bufferAfter * 60);

      const hasConflict = allBusyTimes.some((busyTime) => {
        return (
          (slotStartWithBuffer >= busyTime.start &&
            slotStartWithBuffer < busyTime.end) ||
          (slotEndWithBuffer > busyTime.start &&
            slotEndWithBuffer <= busyTime.end) ||
          (slotStartWithBuffer <= busyTime.start &&
            slotEndWithBuffer >= busyTime.end)
        );
      });

      // Check minimum booking notice
      const now = new Date();
      const minimumNoticeMinutes = eventType.minimumBookingNotice || 0;
      const minimumNoticeTime = addMinutes(now, minimumNoticeMinutes);

      if (!hasConflict && slotStartTime >= minimumNoticeTime) {
        slots.push(decimalToTime(currentTime));
      }

      currentTime += increment;
    }

    return NextResponse.json(
      {
        slots,
        date: dateStr,
        eventType: {
          id: eventType.id,
          title: eventType.title,
          duration: eventType.duration,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching availability:", error);
    return NextResponse.json(
      {
        errors: {
          message: "Internal server error",
          details: error instanceof Error ? error.message : "Unknown error",
        },
      },
      { status: 500 }
    );
  }
}
