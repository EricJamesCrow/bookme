/**
 * Public Router
 *
 * Public procedures that don't require authentication.
 * Used for booking pages, availability checking, etc.
 */

import { z } from 'zod';
import { router, publicProcedure } from '@/server/trpc';
import prisma from '@/lib/prisma';
import { TRPCError } from '@trpc/server';
import { BackendBookingSchema } from '@/lib/validators/booking';
import { v4 as uuidv4 } from 'uuid';
import { updateExternalCalendars } from '@/lib/utils/credentials-utils';
import { sendConfirmationEmails } from '@/lib/utils/resend-utils';
import { getBusyTimes } from '@/lib/utils/google-calendar-utils';
import { WebhookManager } from '@/lib/webhooks/webhook-manager';
import { BookingWebhookData } from '@/lib/types/webhook';
import { Availability, Unavailability } from '@prisma/client';

/**
 * Check if booking time overlaps with unavailability
 */
const doesOverlapWithUnavailability = (
  startTime: string,
  endTime: string,
  timeZone: string,
  unavailableTimes: Unavailability[]
) => {
  if (unavailableTimes.length === 0) {
    return false;
  }
  const startDateTime = new Date(startTime);
  const endDateTime = new Date(endTime);
  return unavailableTimes.some((unavailable) => {
    const unavailableStart = new Date(
      unavailable.startTime.toLocaleString('en-US', { timeZone })
    );
    const unavailableEnd = new Date(
      unavailable.endTime.toLocaleString('en-US', { timeZone })
    );
    return (
      (startDateTime >= unavailableStart && startDateTime < unavailableEnd) ||
      (endDateTime > unavailableStart && endDateTime <= unavailableEnd)
    );
  });
};

export const publicRouter = router({
  /**
   * Get event type by username and slug (public booking page)
   */
  getEventType: publicProcedure
    .input(
      z.object({
        username: z.string(),
        slug: z.string(),
      })
    )
    .query(async ({ input }) => {
      const user = await prisma.user.findUnique({
        where: { username: input.username },
        select: { id: true },
      });

      if (!user) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found',
        });
      }

      const eventType = await prisma.eventType.findFirst({
        where: {
          slug: input.slug,
          userId: user.id,
          hidden: false, // Only show non-hidden event types
        },
        include: {
          availability: true,
          locations: true,
          customInputs: true,
          user: {
            select: {
              id: true,
              name: true,
              username: true,
            },
          },
        },
      });

      if (!eventType) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Event type not found',
        });
      }

      return eventType;
    }),

  /**
   * Get available slots for an event type (public)
   */
  getAvailableSlots: publicProcedure
    .input(
      z.object({
        eventTypeId: z.number(),
        startDate: z.string(),
        endDate: z.string(),
        timeZone: z.string(),
      })
    )
    .query(async ({ input }) => {
      const { eventTypeId, startDate, endDate, timeZone } = input;

      // Fetch event type with availability
      const eventType = await prisma.eventType.findUnique({
        where: { id: eventTypeId },
        include: {
          availability: true,
          user: {
            select: {
              id: true,
            },
          },
        },
      });

      if (!eventType) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Event type not found',
        });
      }

      const { duration, minimumBookingNotice, beforeEventBuffer, afterEventBuffer } = eventType;
      const { days, startTime, endTime } = eventType.availability as Availability;

      // Parse date range
      const start = new Date(startDate);
      const end = new Date(endDate);
      const slots: { date: string; times: string[] }[] = [];

      // Generate slots for each day in the range
      let currentDate = new Date(start);
      while (currentDate <= end) {
        const dayOfWeek = currentDate.getDay();

        // Check if this day is available
        if (days.includes(dayOfWeek)) {
          const dateString = currentDate.toISOString().split('T')[0];
          const availableTimes: string[] = [];

          // Get start and end hours from availability
          const [startHours, startMinutes] = (startTime as any).split(':').map(Number);
          const [endHours, endMinutes] = (endTime as any).split(':').map(Number);

          const startDecimal = startHours + startMinutes / 60;
          const endDecimal = endHours + endMinutes / 60;

          // Generate time slots
          const increment = duration / 60;
          let currentTime = startDecimal;

          while (currentTime + increment <= endDecimal) {
            const hours = Math.floor(currentTime);
            const minutes = Math.round((currentTime - hours) * 60);
            const timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;

            // Create datetime for this slot
            const slotDateTime = new Date(`${dateString}T${timeString}:00`);
            const slotEndTime = new Date(slotDateTime.getTime() + duration * 60000);

            // Check minimum booking notice
            const now = new Date();
            const timeDifference = slotDateTime.getTime() - now.getTime();
            const minimumNoticeMs = minimumBookingNotice * 60 * 1000;

            if (timeDifference >= minimumNoticeMs) {
              // Check conflicts with Google Calendar
              const busyTimes = await getBusyTimes(
                eventType.user.id,
                slotDateTime,
                slotEndTime
              );

              const hasConflict = busyTimes.some((busyTime) => {
                return (
                  (slotDateTime >= busyTime.start && slotDateTime < busyTime.end) ||
                  (slotEndTime > busyTime.start && slotEndTime <= busyTime.end) ||
                  (slotDateTime <= busyTime.start && slotEndTime >= busyTime.end)
                );
              });

              if (!hasConflict) {
                // Check conflicts with existing bookings
                const existingBookings = await prisma.booking.findMany({
                  where: {
                    userId: eventType.user.id,
                    status: {
                      in: ['ACCEPTED', 'PENDING'],
                    },
                    OR: [
                      {
                        AND: [
                          { startTime: { lte: slotDateTime } },
                          { endTime: { gt: slotDateTime } },
                        ],
                      },
                      {
                        AND: [
                          { startTime: { lt: slotEndTime } },
                          { endTime: { gte: slotEndTime } },
                        ],
                      },
                      {
                        AND: [
                          { startTime: { gte: slotDateTime } },
                          { endTime: { lte: slotEndTime } },
                        ],
                      },
                    ],
                  },
                });

                if (existingBookings.length === 0) {
                  availableTimes.push(timeString);
                }
              }
            }

            currentTime += increment;
            currentTime = parseFloat(currentTime.toFixed(2));
          }

          if (availableTimes.length > 0) {
            slots.push({
              date: dateString,
              times: availableTimes,
            });
          }
        }

        // Move to next day
        currentDate.setDate(currentDate.getDate() + 1);
      }

      return { slots };
    }),

  /**
   * Create a booking (public endpoint)
   */
  createBooking: publicProcedure
    .input(BackendBookingSchema)
    .mutation(async ({ input }) => {
      const { eventTypeId, timeZone, startTime, endTime, message, attendees } = input;

      // Fetch event type with user data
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
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: `Event with id: ${eventTypeId} not found.`,
        });
      }

      const { minimumBookingNotice, duration } = event;
      const now = new Date();
      const bookingStartTime = new Date(startTime);
      const bookingEndTime = new Date(endTime);

      // Validate minimum booking notice
      if ((bookingStartTime.getTime() - now.getTime()) / 60000 < minimumBookingNotice) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: `Booking must be made at least ${minimumBookingNotice} minutes in advance.`,
        });
      }

      // Validate duration
      if ((bookingEndTime.getTime() - bookingStartTime.getTime()) / 60000 !== duration) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: `Booking must be ${duration} minutes.`,
        });
      }

      // Check conflicts with cached Google Calendar busy times
      const busyTimes = await getBusyTimes(event.user.id, bookingStartTime, bookingEndTime);

      const hasConflictWithCalendar = busyTimes.some((busyTime) => {
        return (
          (bookingStartTime >= busyTime.start && bookingStartTime < busyTime.end) ||
          (bookingEndTime > busyTime.start && bookingEndTime <= busyTime.end) ||
          (bookingStartTime <= busyTime.start && bookingEndTime >= busyTime.end)
        );
      });

      if (hasConflictWithCalendar) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Time slot conflicts with an existing calendar event.',
        });
      }

      // Check unavailability
      if (
        doesOverlapWithUnavailability(
          startTime,
          endTime,
          timeZone,
          event.user.unavailability
        )
      ) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: `Time slot is unavailable for ${startTime} - ${endTime} ${timeZone}.`,
        });
      }

      // Check for conflicts with existing bookings
      const existingBookings = await prisma.booking.findMany({
        where: {
          userId: event.user.id,
          status: {
            in: ['ACCEPTED', 'PENDING'],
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
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Time slot is already booked. Please select another time.',
        });
      }

      // Check if booking day is within the available days
      const { days } = event.availability as Availability;
      const bookingDayOfWeek = bookingStartTime.getUTCDay();
      if (days.includes(bookingDayOfWeek)) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Booking is not available on selected day.',
        });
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
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Error creating booking.',
        });
      }

      // Update external calendars
      await updateExternalCalendars(booking, timeZone, event.user.id);

      // Send confirmation emails
      await sendConfirmationEmails(booking).catch((error) => {
        console.error('Failed to send confirmation emails:', error);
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
        console.error('Failed to trigger BOOKING_CREATED webhook:', webhookError);
      }

      return { booking };
    }),
});
