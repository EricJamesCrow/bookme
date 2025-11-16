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
