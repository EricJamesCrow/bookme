/**
 * Bookings tRPC Router
 *
 * Handles all booking operations:
 * - list: Get all bookings for the authenticated user with filtering
 * - get: Get a specific booking by ID
 * - cancel: Cancel a booking (updates status to CANCELLED)
 */

import { z } from 'zod';
import { router, protectedProcedure } from '@/server/trpc';
import prisma from '@/lib/prisma';
import { TRPCError } from '@trpc/server';
import { Prisma, BookingStatus } from '@prisma/client';
import { WebhookManager } from '@/lib/webhooks/webhook-manager';
import { BookingWebhookData } from '@/lib/types/webhook';
import { getBusyTimes, updateGoogleCalendarEvent } from '@/lib/utils/google-calendar-utils';
import { sendRescheduleEmails } from '@/lib/utils/resend-utils';

export const bookingsRouter = router({
  /**
   * List all bookings for the authenticated user
   * Supports filtering by status: upcoming, past, cancelled
   */
  list: protectedProcedure
    .input(
      z
        .object({
          status: z.enum(['upcoming', 'past', 'cancelled', 'all']).optional(),
        })
        .optional()
    )
    .query(async ({ input, ctx }) => {
      const userId = parseInt(ctx.user.id as string);
      const status = input?.status;
      const now = new Date();

      let whereClause: any = { userId };

      // Filter by status
      if (status === 'upcoming') {
        whereClause.startTime = { gte: now };
        whereClause.status = { in: ['ACCEPTED', 'PENDING'] };
      } else if (status === 'past') {
        whereClause.endTime = { lt: now };
      } else if (status === 'cancelled') {
        whereClause.status = { in: ['CANCELLED', 'REJECTED'] };
      } else if (!status || status === 'all') {
        // Default: only show non-cancelled
        whereClause.status = { in: ['ACCEPTED', 'PENDING'] };
      }

      const bookings = await prisma.booking.findMany({
        where: whereClause,
        include: {
          eventType: {
            select: {
              id: true,
              title: true,
              duration: true,
              color: true,
              description: true,
            },
          },
          attendees: {
            select: {
              id: true,
              name: true,
              email: true,
              timeZone: true,
              locale: true,
            },
          },
        },
        orderBy: {
          startTime: 'asc',
        },
      });

      return bookings;
    }),

  /**
   * Get a specific booking by ID
   */
  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      const userId = parseInt(ctx.user.id as string);

      const booking = await prisma.booking.findFirst({
        where: {
          id: input.id,
          userId, // Ensure user owns this booking
        },
        include: {
          eventType: {
            select: {
              id: true,
              title: true,
              duration: true,
              color: true,
              description: true,
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  username: true,
                },
              },
            },
          },
          attendees: {
            select: {
              id: true,
              name: true,
              email: true,
              timeZone: true,
              locale: true,
            },
          },
          references: true,
        },
      });

      if (!booking) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Booking not found',
        });
      }

      return booking;
    }),

  /**
   * Cancel a booking
   * Updates status to CANCELLED instead of deleting (preserves history)
   * Triggers BOOKING_CANCELLED webhook
   */
  cancel: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const userId = parseInt(ctx.user.id as string);

      // Verify ownership
      const existingBooking = await prisma.booking.findFirst({
        where: {
          id: input.id,
          userId,
        },
      });

      if (!existingBooking) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Booking not found',
        });
      }

      try {
        const booking = await prisma.booking.update({
          where: { id: input.id },
          data: {
            status: 'CANCELLED',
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
          console.error('Failed to trigger BOOKING_CANCELLED webhook:', webhookError);
        }

        return {
          success: true,
          message: 'Booking cancelled successfully',
          booking,
        };
      } catch (error: any) {
        if (
          error.constructor.name === Prisma.PrismaClientKnownRequestError.name &&
          error.code === 'P2025'
        ) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Booking not found',
          });
        }

        console.error('Error cancelling booking:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to cancel booking',
        });
      }
    }),

  /**
   * Reschedule a booking (host-initiated)
   * Updates booking time, sends notifications, updates Google Calendar
   * Triggers BOOKING_RESCHEDULED webhook
   */
  reschedule: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        newStartTime: z.string().datetime(),
        newEndTime: z.string().datetime(),
        reason: z.string().max(255).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const userId = parseInt(ctx.user.id as string);

      // Find booking and verify ownership
      const booking = await prisma.booking.findFirst({
        where: {
          id: input.id,
          userId, // Ensure user owns this booking
        },
        include: {
          eventType: {
            include: {
              availability: true,
            },
          },
          attendees: true,
          references: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      if (!booking) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Booking not found',
        });
      }

      // Validate booking can be rescheduled
      if (booking.status === 'CANCELLED') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Cannot reschedule a cancelled booking',
        });
      }

      if (booking.status === 'REJECTED') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Cannot reschedule a rejected booking',
        });
      }

      const newStartTime = new Date(input.newStartTime);
      const newEndTime = new Date(input.newEndTime);

      // Basic validation
      const { duration, minimumBookingNotice } = booking.eventType;

      // Check minimum booking notice
      const now = new Date();
      const timeDifference = newStartTime.getTime() - now.getTime();
      const minimumNoticeMs = minimumBookingNotice * 60 * 1000;

      if (timeDifference < minimumNoticeMs) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: `Booking must be made at least ${minimumBookingNotice} minutes in advance.`,
        });
      }

      // Validate duration
      if ((newEndTime.getTime() - newStartTime.getTime()) / 60000 !== duration) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: `Booking must be ${duration} minutes long.`,
        });
      }

      // Check conflicts with Google Calendar
      const busyTimes = await getBusyTimes(userId, newStartTime, newEndTime);

      const hasConflictWithCalendar = busyTimes.some((busyTime) => {
        return (
          (newStartTime >= busyTime.start && newStartTime < busyTime.end) ||
          (newEndTime > busyTime.start && newEndTime <= busyTime.end) ||
          (newStartTime <= busyTime.start && newEndTime >= busyTime.end)
        );
      });

      if (hasConflictWithCalendar) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Time slot conflicts with an existing calendar event.',
        });
      }

      // Check conflicts with existing bookings (exclude current booking)
      const existingBookings = await prisma.booking.findMany({
        where: {
          userId,
          id: {
            not: booking.id, // Don't check against itself
          },
          status: {
            in: ['ACCEPTED', 'PENDING'],
          },
          OR: [
            {
              AND: [{ startTime: { lte: newStartTime } }, { endTime: { gt: newStartTime } }],
            },
            {
              AND: [{ startTime: { lt: newEndTime } }, { endTime: { gte: newEndTime } }],
            },
            {
              AND: [{ startTime: { gte: newStartTime } }, { endTime: { lte: newEndTime } }],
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

      // Store previous times for history
      const previousStartTime = booking.startTime;
      const previousEndTime = booking.endTime;

      try {
        // Use transaction to ensure atomicity
        const [updatedBooking, history] = await prisma.$transaction([
          // Update booking
          prisma.booking.update({
            where: { id: booking.id },
            data: {
              startTime: newStartTime,
              endTime: newEndTime,
            },
            include: {
              attendees: true,
              eventType: {
                select: {
                  id: true,
                  title: true,
                  duration: true,
                  description: true,
                },
              },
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
              newStartTime,
              newEndTime,
              rescheduledBy: 'HOST',
              reason: input.reason,
            },
          }),
        ]);

        // Update Google Calendar event
        try {
          await updateGoogleCalendarEvent(booking, newStartTime, newEndTime, 'UTC');
        } catch (calendarError) {
          console.error('Failed to update Google Calendar event:', calendarError);
          // Don't fail the reschedule if Google Calendar update fails
        }

        // Send reschedule notification emails
        try {
          await sendRescheduleEmails(
            updatedBooking,
            previousStartTime,
            previousEndTime,
            'HOST' // This is host-initiated
          );
        } catch (emailError) {
          console.error('Failed to send reschedule emails:', emailError);
          // Don't fail the reschedule if email sending fails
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
            message: updatedBooking.message,
            startTime: newStartTime.toISOString(),
            endTime: newEndTime.toISOString(),
            status: updatedBooking.status,
            paid: updatedBooking.paid,
            previousStartTime: previousStartTime.toISOString(),
            previousEndTime: previousEndTime.toISOString(),
            rescheduledBy: 'HOST',
            rescheduledAt: history.rescheduledAt.toISOString(),
            attendees: updatedBooking.attendees.map((attendee) => ({
              name: attendee.name,
              email: attendee.email,
              timeZone: attendee.timeZone,
              locale: attendee.locale || undefined,
            })),
            eventType: {
              title: updatedBooking.eventType.title,
              duration: updatedBooking.eventType.duration,
              description: updatedBooking.eventType.description || undefined,
            },
            createdAt: updatedBooking.createdAt.toISOString(),
            updatedAt: updatedBooking.updatedAt.toISOString(),
          });
        } catch (webhookError) {
          console.error('Failed to trigger BOOKING_RESCHEDULED webhook:', webhookError);
          // Don't fail the reschedule if webhook fails
        }

        return {
          success: true,
          message: 'Booking rescheduled successfully',
          booking: updatedBooking,
          history,
        };
      } catch (error: any) {
        console.error('Error rescheduling booking:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to reschedule booking',
        });
      }
    }),

  /**
   * Get booking statistics for the authenticated user
   */
  stats: protectedProcedure.query(async ({ ctx }) => {
    const userId = parseInt(ctx.user.id as string);
    const now = new Date();

    const [upcomingCount, pastCount, cancelledCount, totalCount] = await Promise.all([
      // Upcoming bookings
      prisma.booking.count({
        where: {
          userId,
          startTime: { gte: now },
          status: { in: ['ACCEPTED', 'PENDING'] },
        },
      }),
      // Past bookings
      prisma.booking.count({
        where: {
          userId,
          endTime: { lt: now },
        },
      }),
      // Cancelled bookings
      prisma.booking.count({
        where: {
          userId,
          status: { in: ['CANCELLED', 'REJECTED'] },
        },
      }),
      // Total bookings
      prisma.booking.count({
        where: {
          userId,
        },
      }),
    ]);

    return {
      upcoming: upcomingCount,
      past: pastCount,
      cancelled: cancelledCount,
      total: totalCount,
    };
  }),
});
