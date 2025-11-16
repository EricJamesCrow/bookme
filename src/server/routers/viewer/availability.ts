/**
 * Availability tRPC Router
 *
 * Handles all availability operations:
 * - list: Get all availability schedules for the authenticated user
 * - get: Get a specific availability schedule by ID
 * - create: Create a new availability schedule
 * - update: Update an existing availability schedule
 * - delete: Delete an availability schedule
 */

import { z } from 'zod';
import { router, protectedProcedure } from '@/server/trpc';
import prisma from '@/lib/prisma';
import { AvailabilitySchema, PatchAvailabilitySchema } from '@/lib/validators/availability';
import { TRPCError } from '@trpc/server';
import { Prisma } from '@prisma/client';

export const availabilityRouter = router({
  /**
   * List all availability schedules for the authenticated user
   */
  list: protectedProcedure.query(async ({ ctx }) => {
    const userId = parseInt(ctx.user.id as string);

    return await prisma.availability.findMany({
      where: { userId },
      include: {
        schedule: {
          select: {
            id: true,
            name: true,
            timeZone: true,
            isDefault: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }),

  /**
   * Get a specific availability schedule by ID
   */
  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      const userId = parseInt(ctx.user.id as string);

      const availability = await prisma.availability.findFirst({
        where: {
          id: input.id,
          userId, // Ensure user owns this availability
        },
        include: {
          schedule: {
            select: {
              id: true,
              name: true,
              timeZone: true,
              isDefault: true,
            },
          },
        },
      });

      if (!availability) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Availability not found',
        });
      }

      return availability;
    }),

  /**
   * Get primary/default availability for the authenticated user
   */
  getPrimary: protectedProcedure.query(async ({ ctx }) => {
    const userId = parseInt(ctx.user.id as string);

    const availability = await prisma.availability.findFirst({
      where: { userId },
      include: {
        schedule: {
          select: {
            id: true,
            name: true,
            timeZone: true,
            isDefault: true,
          },
        },
      },
    });

    return availability;
  }),

  /**
   * Create a new availability schedule
   */
  create: protectedProcedure
    .input(AvailabilitySchema)
    .mutation(async ({ input, ctx }) => {
      const userId = parseInt(ctx.user.id as string);

      const { days, startTime, endTime, scheduleId } = input;

      try {
        const availability = await prisma.availability.create({
          data: {
            userId,
            days,
            startTime,
            endTime,
            ...(scheduleId && { scheduleId }),
          },
          include: {
            schedule: {
              select: {
                id: true,
                name: true,
                timeZone: true,
                isDefault: true,
              },
            },
          },
        });

        return availability;
      } catch (error) {
        console.error('Error creating availability:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to create availability',
        });
      }
    }),

  /**
   * Update an existing availability schedule
   */
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        data: PatchAvailabilitySchema,
      })
    )
    .mutation(async ({ input, ctx }) => {
      const userId = parseInt(ctx.user.id as string);

      // Verify ownership
      const existingAvailability = await prisma.availability.findFirst({
        where: {
          id: input.id,
          userId,
        },
      });

      if (!existingAvailability) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Availability not found',
        });
      }

      try {
        const availability = await prisma.availability.update({
          where: { id: input.id },
          data: input.data,
          include: {
            schedule: {
              select: {
                id: true,
                name: true,
                timeZone: true,
                isDefault: true,
              },
            },
          },
        });

        return availability;
      } catch (error: any) {
        if (
          error.constructor.name === Prisma.PrismaClientKnownRequestError.name &&
          error.code === 'P2025'
        ) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Availability not found',
          });
        }

        console.error('Error updating availability:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update availability',
        });
      }
    }),

  /**
   * Delete an availability schedule
   */
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const userId = parseInt(ctx.user.id as string);

      // Verify ownership
      const existingAvailability = await prisma.availability.findFirst({
        where: {
          id: input.id,
          userId,
        },
      });

      if (!existingAvailability) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Availability not found',
        });
      }

      try {
        await prisma.availability.delete({
          where: { id: input.id },
        });

        return { success: true, message: 'Availability deleted' };
      } catch (error: any) {
        if (
          error.constructor.name === Prisma.PrismaClientKnownRequestError.name &&
          error.code === 'P2025'
        ) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Availability not found',
          });
        }

        console.error('Error deleting availability:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to delete availability',
        });
      }
    }),
});
