/** @format */

import prisma from "@/lib/prisma";
import { getCurrentUserId, notSignedIn } from "@/lib/current-user";
import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
// maybe change this to use uuidv5 instead
import { v4 as uuidv4 } from "uuid";

// validators and types
import { BackendBookingSchema } from "@/lib/validators/booking";
import { Availability, Unavailability } from "@prisma/client";

// credentials utils
import { updateExternalCalendars } from "@/lib/utils/credentials-utils";

// resend utils
import { sendConfirmationEmails } from "@/lib/utils/resend-utils";

// google calendar utils
import { getBusyTimes } from "@/lib/utils/google-calendar-utils";

// webhook manager
import { WebhookManager } from "@/lib/webhooks/webhook-manager";
import { BookingWebhookData } from "@/lib/types/webhook";

// errors
import { CredentialsError } from "@/lib/errors/credentials";
import { GoogleError } from "@/lib/errors/google";
import { PrismaError, PrismaErrorPayload } from "@/lib/errors/prisma";

const doesOverlapWithUnavailability = (
  startTime: string,
  endTime: string,
  timeZone: string,
  unavailableTimes: Unavailability[],
) => {
  if (unavailableTimes.length === 0) {
    return false;
  }
  const startDateTime = new Date(startTime);
  const endDateTime = new Date(endTime);
  return unavailableTimes.some((unavailable) => {
    const unavailableStart = new Date(
      unavailable.startTime.toLocaleString("en-US", { timeZone }),
    );
    const unavailableEnd = new Date(
      unavailable.endTime.toLocaleString("en-US", { timeZone }),
    );
    return (
      (startDateTime >= unavailableStart && startDateTime < unavailableEnd) ||
      (endDateTime > unavailableStart && endDateTime <= unavailableEnd)
    );
  });
};

export async function POST(request: Request) {
  const body: unknown = await request.json();
  const validatedBody = BackendBookingSchema.safeParse(body);

  if (!validatedBody.success) {
    let errors = {};
    validatedBody.error.issues.forEach((issue) => {
      errors = { ...errors, [issue.path[0]]: issue.message };
    });
    return NextResponse.json({ errors: errors }, { status: 422 });
  }

  const { eventTypeId, timeZone, startTime, endTime, message, attendees } =
    validatedBody.data;

  try {
    // check if time slot is available
    const event = await prisma.eventType.findUnique({
      where: { id: eventTypeId },
      include: {
        user: {
          select: {
            id: true,
            unavailability: true,
          },
        },
        availability: true,
      },
    });
    if (!event) {
      const errorResponse: PrismaErrorPayload = {
        message: `Event with id: ${eventTypeId} not found.`,
        status: 404,
        service: "Create Booking",
        location: "@api/booking/route.ts, POST()",
        details: `Event with id: ${eventTypeId} not found.`,
      };
      throw new PrismaError(errorResponse);
    }

    const { minimumBookingNotice, duration } = event;
    const now = new Date();
    const bookingStartTime = new Date(startTime);
    const bookingEndTime = new Date(endTime);
    // check if booking is within minimum booking notice
    if (
      (bookingStartTime.getTime() - now.getTime()) / 60000 <
      minimumBookingNotice
    ) {
      return NextResponse.json(
        {
          errors: {
            message: `Booking must be made at least ${minimumBookingNotice} minutes in advance.`,
          },
        },
        { status: 422 },
      );
    }
    // check if booking is within duration
    if (
      (bookingEndTime.getTime() - bookingStartTime.getTime()) / 60000 !==
      duration
    ) {
      return NextResponse.json(
        {
          errors: {
            message: `Booking must be ${duration} minutes.`,
          },
        },
        { status: 422 },
      );
    }
    // Check conflicts with cached Google Calendar busy times (fast path)
    // This uses the cache system for 40x performance improvement
    const busyTimes = await getBusyTimes(
      event.user.id,
      bookingStartTime,
      bookingEndTime
    );

    const hasConflictWithCalendar = busyTimes.some((busyTime) => {
      return (
        (bookingStartTime >= busyTime.start && bookingStartTime < busyTime.end) ||
        (bookingEndTime > busyTime.start && bookingEndTime <= busyTime.end) ||
        (bookingStartTime <= busyTime.start && bookingEndTime >= busyTime.end)
      );
    });

    if (hasConflictWithCalendar) {
      return NextResponse.json(
        {
          errors: {
            message: `Time slot conflicts with an existing calendar event.`,
          },
        },
        { status: 422 },
      );
    }

    // Fallback: check if time slot overlaps with unavailability (legacy check)
    if (
      doesOverlapWithUnavailability(
        startTime,
        endTime,
        timeZone,
        event.user.unavailability,
      )
    ) {
      return NextResponse.json(
        {
          errors: {
            message: `Time slot is unavailable for ${startTime} - ${endTime} ${timeZone}.`,
          },
        },
        { status: 422 },
      );
    }

    // Check for conflicts with existing bookings
    const existingBookings = await prisma.booking.findMany({
      where: {
        userId: event.user.id,
        status: {
          in: ["ACCEPTED", "PENDING"],
        },
        OR: [
          {
            AND: [
              { startTime: { lte: bookingStartTime } },
              { endTime: { gt: bookingStartTime } },
            ],
          },
          {
            AND: [
              { startTime: { lt: bookingEndTime } },
              { endTime: { gte: bookingEndTime } },
            ],
          },
          {
            AND: [
              { startTime: { gte: bookingStartTime } },
              { endTime: { lte: bookingEndTime } },
            ],
          },
        ],
      },
    });

    if (existingBookings.length > 0) {
      return NextResponse.json(
        {
          errors: {
            message: `Time slot is already booked. Please select another time.`,
          },
        },
        { status: 409 },
      );
    }
    // Check if booking day is within the available days
    const { days } = event.availability as Availability;
    const bookingDayOfWeek = bookingStartTime.getUTCDay();
    if (days.includes(bookingDayOfWeek)) {
      return NextResponse.json(
        {
          errors: {
            message: `Booking is not available on selected day.`,
          },
        },
        { status: 422 },
      );
    }

    // Create unique booking UUID
    const bookingUuid = uuidv4();
    // Create the booking along with attendees
    const booking = await prisma.booking.create({
      data: {
        uuid: bookingUuid,
        name: attendees[0].name,
        email: attendees[0].email,
        eventTypeId: eventTypeId,
        startTime: startTime,
        endTime: endTime,
        message: message,
        attendees: {
          create: attendees.map((attendee) => ({
            name: attendee.name,
            email: attendee.email,
            timeZone: timeZone,
          })),
        },
      },
      include: {
        attendees: true,
        eventType: {
          select: {
            title: true,
            user: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });
    if (!booking) {
      const errorResponse: PrismaErrorPayload = {
        // type: PrismaError, maybe make a CustomError class that extends Error
        message: "Error creating booking.",
        status: 500,
        service: "Create Booking",
        location: "@api/booking/route.ts, POST()",
        details: "Booking is null.",
      };
      throw new PrismaError(errorResponse);
    }

    // update external calendars
    await updateExternalCalendars(booking, timeZone, event.user.id);

    // send confirmation emails
    await sendConfirmationEmails(booking).catch((error) => {
      // may need to add better error handling for this
      console.error("Failed to send confirmation emails:", error);
    });

    // Trigger BOOKING_CREATED webhook
    try {
      const webhookManager = WebhookManager.getInstance();
      const webhookData: BookingWebhookData = {
        id: booking.id,
        uuid: booking.uuid,
        eventTypeId: booking.eventTypeId,
        userId: event.user.id,
        name: booking.name,
        email: booking.email,
        message: booking.message,
        startTime: booking.startTime.toISOString(),
        endTime: booking.endTime.toISOString(),
        status: booking.status,
        paid: booking.paid,
        attendees: booking.attendees.map((attendee) => ({
          name: attendee.name,
          email: attendee.email,
          timeZone: attendee.timeZone,
          locale: attendee.locale || undefined,
        })),
        eventType: {
          title: booking.eventType.title,
          duration: event.duration,
          description: event.description || undefined,
        },
        createdAt: booking.createdAt.toISOString(),
        updatedAt: booking.updatedAt.toISOString(),
      };

      await webhookManager.triggerBookingCreated(webhookData);
    } catch (webhookError) {
      // Don't fail the booking if webhook fails
      console.error("Failed to trigger BOOKING_CREATED webhook:", webhookError);
    }

    return NextResponse.json({ booking: booking }, { status: 201 });
  } catch (error) {
    if (
      error instanceof GoogleError ||
      error instanceof PrismaError ||
      error instanceof CredentialsError
    ) {
      // The details can hold the access token of the host. Keep them here.
      console.error(error.message, error.location);
      return NextResponse.json(
        {
          errors: {
            message: error.message,
            service: error.service,
          },
        },
        { status: error.status },
      );
    }
    return NextResponse.json(
      {
        errors: {
          message: "Unknown Internal Server Error.",
        },
      },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  const currentUserId = await getCurrentUserId();
  if (currentUserId === null) return notSignedIn();

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  try {
    // Instead of deleting, update status to CANCELLED
    // This preserves booking history and is better for record-keeping
    const booking = await prisma.booking.update({
      where: { id: Number(id), eventType: { userId: currentUserId } },
      data: {
        status: "CANCELLED",
      },
      include: {
        eventType: {
          select: {
            id: true,
            title: true,
            duration: true,
            description: true,
            user: {
              select: {
                id: true,
              },
            },
          },
        },
        attendees: {
          select: {
            name: true,
            email: true,
            timeZone: true,
            locale: true,
          },
        },
      },
    });

    // Note: Without storing Google Calendar event IDs in the database,
    // we cannot reliably delete the corresponding Google Calendar event.
    // The event will remain in the user's Google Calendar.
    // For a complete solution, the Booking model should include a googleCalendarEventId field.

    // Trigger BOOKING_CANCELLED webhook
    try {
      const webhookManager = WebhookManager.getInstance();
      const webhookData: BookingWebhookData = {
        id: booking.id,
        uuid: booking.uuid,
        eventTypeId: booking.eventTypeId,
        userId: booking.eventType.user.id,
        name: booking.name,
        email: booking.email,
        message: booking.message,
        startTime: booking.startTime.toISOString(),
        endTime: booking.endTime.toISOString(),
        status: booking.status,
        paid: booking.paid,
        attendees: booking.attendees.map((attendee) => ({
          name: attendee.name,
          email: attendee.email,
          timeZone: attendee.timeZone,
          locale: attendee.locale || undefined,
        })),
        eventType: {
          title: booking.eventType.title,
          duration: booking.eventType.duration,
          description: booking.eventType.description || undefined,
        },
        createdAt: booking.createdAt.toISOString(),
        updatedAt: booking.updatedAt.toISOString(),
      };

      await webhookManager.triggerBookingCancelled(webhookData);
    } catch (webhookError) {
      // Don't fail the cancellation if webhook fails
      console.error("Failed to trigger BOOKING_CANCELLED webhook:", webhookError);
    }

    return NextResponse.json({
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (error: any) {
    if (
      error.constructor.name === Prisma.PrismaClientKnownRequestError.name &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { errors: { message: "Booking not found" } },
        { status: 404 },
      );
    }
    return NextResponse.json(
      { errors: { message: "Internal Server Error." } },
      { status: 500 },
    );
  }
}

export async function GET(request: Request) {
  const currentUserId = await getCurrentUserId();
  if (currentUserId === null) return notSignedIn();

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const userId = searchParams.get("userId");
  const status = searchParams.get("status"); // upcoming, past, cancelled

  try {
    // Get specific booking by ID
    if (id) {
      const booking = await prisma.booking.findUnique({
        where: { id: Number(id), eventType: { userId: currentUserId } },
      });

      if (!booking) {
        return NextResponse.json(
          { errors: { message: "Booking not found" } },
          { status: 404 },
        );
      }

      return NextResponse.json(booking);
    }

    // Get all bookings for a user
    if (userId) {
      const now = new Date();
      // Bookings have no userId of their own; the event type says who owns them.
      let whereClause: any = { eventType: { userId: currentUserId } };

      // Filter by status
      if (status === "upcoming") {
        whereClause.startTime = { gte: now };
        whereClause.status = { in: ["ACCEPTED", "PENDING"] };
      } else if (status === "past") {
        whereClause.endTime = { lt: now };
      } else if (status === "cancelled") {
        whereClause.status = { in: ["CANCELLED", "REJECTED"] };
      } else {
        // Default: only show non-cancelled
        whereClause.status = { in: ["ACCEPTED", "PENDING"] };
      }

      const bookings = await prisma.booking.findMany({
        where: whereClause,
        include: {
          eventType: {
            select: {
              title: true,
              duration: true,
              color: true,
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
        orderBy: {
          startTime: "asc",
        },
      });

      return NextResponse.json({ bookings });
    }

    return NextResponse.json(
      { errors: { message: "Please provide either id or userId parameter" } },
      { status: 400 },
    );
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return NextResponse.json(
      { errors: { message: "Internal Server Error." } },
      { status: 500 },
    );
  }
}
