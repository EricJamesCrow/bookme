/**
 * Event Types tRPC Router
 *
 * Handles all event type operations:
 * - list: Get all event types for the authenticated user
 * - get: Get a specific event type by ID
 * - create: Create a new event type
 * - update: Update an existing event type
 * - delete: Delete an event type
 */

import { z } from 'zod';
import { router, protectedProcedure } from '@/server/trpc';
import prisma from '@/lib/prisma';
import { EventTypesSchema } from '@/lib/validators/event-types';
import { ownsAvailability } from '@/lib/owns-availability';
import { TRPCError } from '@trpc/server';
import { Prisma } from '@prisma/client';

export const eventTypesRouter = router({
  /**
   * List all event types for the authenticated user
   */
  list: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.user.id;

    return await prisma.eventType.findMany({
      where: { userId },
      include: {
        availability: true,
        locations: true,
        customInputs: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            username: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }),

  /**
   * Get a specific event type by ID
   */
  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      const userId = ctx.user.id;

      const eventType = await prisma.eventType.findFirst({
        where: {
          id: input.id,
          userId, // Ensure user owns this event type
        },
        include: {
          availability: true,
          locations: true,
          customInputs: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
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
   * Create a new event type
   */
  create: protectedProcedure
    .input(EventTypesSchema)
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.user.id;

      const {
        title,
        slug,
        color,
        locations,
        duration,
        description,
        hidden,
        timeZone,
        availabilityId,
        periodStartDate,
        periodEndDate,
        minimumBookingNotice,
        beforeEventBuffer,
        afterEventBuffer,
        disableGuests,
        schedulingType,
        customInputs,
      } = input;

      if (!(await ownsAvailability(userId, availabilityId))) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Availability not found',
        });
      }

      try {
        const eventType = await prisma.eventType.create({
          data: {
            title,
            slug,
            color,
            ...(locations && {
              locations: {
                create: locations.map((location) => ({
                  type: location.type,
                  details: location.details,
                })),
              },
            }),
            duration,
            description,
            hidden,
            timeZone,
            availabilityId,
            periodStartDate,
            periodEndDate,
            minimumBookingNotice,
            beforeEventBuffer,
            afterEventBuffer,
            disableGuests,
            schedulingType,
            userId,
          },
          include: {
            availability: true,
            locations: true,
            customInputs: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                username: true,
              },
            },
          },
        });

        return eventType;
      } catch (error) {
        console.error('Error creating event type:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to create event type',
        });
      }
    }),

  /**
   * Update an existing event type
   */
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        data: EventTypesSchema.partial(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.user.id;

      // Verify ownership
      const existingEventType = await prisma.eventType.findFirst({
        where: {
          id: input.id,
          userId,
        },
      });

      if (!existingEventType) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Event type not found',
        });
      }

      const { locations, userId: _, ...props } = input.data;

      if (
        props.availabilityId !== undefined &&
        !(await ownsAvailability(userId, props.availabilityId))
      ) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Availability not found',
        });
      }

      try {
        const updatedEventType = await prisma.eventType.update({
          where: { id: input.id },
          data: {
            ...props,
            // TODO: Handle location updates properly
            // Currently commented out in original code
          } as Prisma.EventTypeUncheckedUpdateInput,
          include: {
            availability: true,
            locations: true,
            customInputs: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                username: true,
              },
            },
          },
        });

        return updatedEventType;
      } catch (error) {
        console.error('Error updating event type:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update event type',
        });
      }
    }),

  /**
   * Delete an event type
   */
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.user.id;

      // Verify ownership
      const existingEventType = await prisma.eventType.findFirst({
        where: {
          id: input.id,
          userId,
        },
      });

      if (!existingEventType) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Event type not found',
        });
      }

      try {
        await prisma.eventType.delete({
          where: { id: input.id },
        });

        return { success: true, message: 'Event type deleted' };
      } catch (error: any) {
        if (
          error.constructor.name === Prisma.PrismaClientKnownRequestError.name &&
          error.code === 'P2025'
        ) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Event type not found',
          });
        }

        console.error('Error deleting event type:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to delete event type',
        });
      }
    }),
});
