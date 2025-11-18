/**
 * REST API - Booking Rescheduling
 *
 * PATCH /api/bookings/:uuid/reschedule - Reschedule a booking
 *
 * Public endpoint for attendees to reschedule their booking.
 * Also usable by authenticated users for their own bookings.
 */

import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { RescheduleBookingSchema } from '@/lib/validators/booking';
import { getBusyTimes, updateGoogleCalendarEvent } from '@/lib/utils/google-calendar-utils';
import { sendRescheduleEmails } from '@/lib/utils/resend-utils';
import { WebhookManager } from '@/lib/webhooks/webhook-manager';

/**
 * Check if new time slot is available
 */
async function checkAvailability(
  eventTypeId: number,
  userId: number,
  newStartTime: Date,
  newEndTime: Date,
  currentBookingId: number
): Promise<{ available: boolean; error?: string }> {
  // Fetch event type with availability
  const eventType = await prisma.eventType.findUnique({
    where: { id: eventTypeId },
    include: {
      availability: true,
      user: {
        select: {
          id: true,
          unavailability: true,
        },
      },
    },
  });

  if (!eventType) {
    return { available: false, error: 'Event type not found' };
  }

  const { duration, minimumBookingNotice } = eventType;

  // Check minimum booking notice
  const now = new Date();
  const timeDifference = newStartTime.getTime() - now.getTime();
  const minimumNoticeMs = minimumBookingNotice * 60 * 1000;

  if (timeDifference < minimumNoticeMs) {
    return {
      available: false,
      error: `Booking must be made at least ${minimumBookingNotice} minutes in advance.`,
    };
  }

  // Validate duration
  if ((newEndTime.getTime() - newStartTime.getTime()) / 60000 !== duration) {
    return {
      available: false,
      error: `Booking must be ${duration} minutes long.`,
    };
  }

  // Check conflicts with Google Calendar (cached)
  const busyTimes = await getBusyTimes(userId, newStartTime, newEndTime);

  const hasConflictWithCalendar = busyTimes.some((busyTime) => {
    return (
      (newStartTime >= busyTime.start && newStartTime < busyTime.end) ||
      (newEndTime > busyTime.start && newEndTime <= busyTime.end) ||
      (newStartTime <= busyTime.start && newEndTime >= busyTime.end)
    );
  });

  if (hasConflictWithCalendar) {
    return {
      available: false,
      error: 'Time slot conflicts with an existing calendar event.',
    };
  }

  // Check conflicts with existing bookings (exclude current booking)
  const existingBookings = await prisma.booking.findMany({
    where: {
      userId,
      id: {
        not: currentBookingId, // Don't check against itself
      },
      status: {
        in: ['ACCEPTED', 'PENDING'],
      },
      OR: [
        {
          AND: [
            { startTime: { lte: newStartTime } },
            { endTime: { gt: newStartTime } },
          ],
        },
        {
          AND: [
            { startTime: { lt: newEndTime } },
            { endTime: { gte: newEndTime } },
          ],
        },
        {
          AND: [
            { startTime: { gte: newStartTime } },
            { endTime: { lte: newEndTime } },
          ],
        },
      ],
    },
  });

  if (existingBookings.length > 0) {
    return {
      available: false,
      error: 'Time slot is already booked. Please select another time.',
    };
  }

  return { available: true };
}

/**
 * PATCH /api/bookings/:uuid/reschedule
 * Reschedule a booking to a new time
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { uuid: string } }
) {
  try {
    const body = await request.json();
    const validatedBody = RescheduleBookingSchema.safeParse(body);

    if (!validatedBody.success) {
      const errors: Record<string, string> = {};
      validatedBody.error.issues.forEach((issue) => {
        errors[issue.path[0] as string] = issue.message;
      });
      return NextResponse.json({ errors }, { status: 422 });
    }

    const { newStartTime, newEndTime, rescheduleReason } = validatedBody.data;

    // Find booking by UUID
    const booking = await prisma.booking.findUnique({
      where: { uuid: params.uuid },
      include: {
        eventType: {
          include: {
            availability: true,
          },
        },
        attendees: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        references: true,
      },
    });

    if (!booking) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }

    // Validate booking can be rescheduled
    if (booking.status === 'CANCELLED') {
      return NextResponse.json(
        { error: 'Cannot reschedule a cancelled booking' },
        { status: 400 }
      );
    }

    if (booking.status === 'REJECTED') {
      return NextResponse.json(
        { error: 'Cannot reschedule a rejected booking' },
        { status: 400 }
      );
    }

    // Optional: Prevent rescheduling past bookings
    if (booking.endTime < new Date()) {
      return NextResponse.json(
        { error: 'Cannot reschedule past bookings' },
        { status: 400 }
      );
    }

    // Check if new time slot is available
    const availabilityCheck = await checkAvailability(
      booking.eventTypeId,
      booking.userId!,
      new Date(newStartTime),
      new Date(newEndTime),
      booking.id
    );

    if (!availabilityCheck.available) {
      return NextResponse.json(
        { error: availabilityCheck.error },
        { status: 409 }
      );
    }

    // Store previous times for history
    const previousStartTime = booking.startTime;
    const previousEndTime = booking.endTime;

    // Use transaction to ensure atomicity
    const [updatedBooking, history] = await prisma.$transaction([
      // Update booking
      prisma.booking.update({
        where: { id: booking.id },
        data: {
          startTime: new Date(newStartTime),
          endTime: new Date(newEndTime),
        },
        include: {
          attendees: true,
          eventType: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),

      // Create history record
      prisma.bookingHistory.create({
        data: {
          bookingId: booking.id,
          previousStartTime,
          previousEndTime,
          newStartTime: new Date(newStartTime),
          newEndTime: new Date(newEndTime),
          rescheduledBy: 'ATTENDEE', // Default to attendee for public endpoint
          reason: rescheduleReason,
        },
      }),
    ]);

    // Update Google Calendar event
    try {
      await updateGoogleCalendarEvent(
        booking,
        new Date(newStartTime),
        new Date(newEndTime),
        'UTC' // TODO: Get timezone from booking/event type
      );
    } catch (calendarError) {
      console.error('Failed to update Google Calendar event:', calendarError);
      // Don't fail the reschedule if Google Calendar update fails
      // The booking is still rescheduled successfully
    }

    // Send reschedule notification emails
    try {
      await sendRescheduleEmails(
        updatedBooking,
        previousStartTime,
        previousEndTime,
        'ATTENDEE' // This is a public endpoint, so always ATTENDEE-initiated
      );
    } catch (emailError) {
      console.error('Failed to send reschedule emails:', emailError);
      // Don't fail the reschedule if email sending fails
      // The booking is still rescheduled successfully
    }

    // Trigger BOOKING_RESCHEDULED webhook
    try {
      const webhookManager = WebhookManager.getInstance();
      await webhookManager.triggerBookingRescheduled({
        id: updatedBooking.id,
        uuid: updatedBooking.uuid,
        eventTypeId: updatedBooking.eventTypeId,
        userId: updatedBooking.userId!,
        name: updatedBooking.name,
        email: updatedBooking.email,
        previousStartTime: previousStartTime.toISOString(),
        previousEndTime: previousEndTime.toISOString(),
        newStartTime: newStartTime,
        newEndTime: newEndTime,
        rescheduledBy: 'ATTENDEE',
        rescheduledAt: history.rescheduledAt.toISOString(),
        attendees: updatedBooking.attendees.map((attendee) => ({
          name: attendee.name,
          email: attendee.email,
          timeZone: attendee.timeZone,
        })),
        eventType: {
          title: updatedBooking.eventType.title,
          duration: updatedBooking.eventType.duration,
        },
      });
    } catch (webhookError) {
      console.error('Failed to trigger BOOKING_RESCHEDULED webhook:', webhookError);
      // Don't fail the reschedule if webhook fails
    }

    return NextResponse.json({
      booking: updatedBooking,
      history,
      message: 'Booking rescheduled successfully',
    });
  } catch (error) {
    console.error('Error rescheduling booking:', error);
    return NextResponse.json(
      { error: 'Failed to reschedule booking' },
      { status: 500 }
    );
  }
}
