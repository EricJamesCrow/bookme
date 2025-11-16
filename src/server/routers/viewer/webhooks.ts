/**
 * Webhooks tRPC Router
 *
 * Handles all webhook trigger operations:
 * - list: Get all webhook triggers for the authenticated user
 * - get: Get a specific webhook trigger by ID
 * - create: Create a new webhook trigger
 * - update: Update an existing webhook trigger
 * - delete: Delete a webhook trigger
 * - test: Test a webhook trigger
 */

import { z } from 'zod';
import { router, protectedProcedure } from '@/server/trpc';
import prisma from '@/lib/prisma';
import { TRPCError } from '@trpc/server';
import { Prisma } from '@prisma/client';

const webhookTriggerInputSchema = z.object({
  subscriberUrl: z.string().url(),
  eventType: z.enum([
    'BOOKING_CREATED',
    'BOOKING_CANCELLED',
    'BOOKING_RESCHEDULED',
    'BOOKING_REJECTED',
    'BOOKING_CONFIRMED',
    'BOOKING_PAID',
    'BOOKING_PAYMENT_FAILED',
    'BOOKING_NO_SHOW',
    'FORM_SUBMITTED',
    'MEETING_STARTED',
    'MEETING_ENDED',
  ]),
  active: z.boolean().default(true),
  secret: z.string().optional(),
  eventTypeId: z.number().optional(),
});

export const webhooksRouter = router({
  /**
   * List all webhook triggers for the authenticated user
   */
  list: protectedProcedure.query(async ({ ctx }) => {
    const userId = parseInt(ctx.user.id as string);

    return await prisma.webhookTrigger.findMany({
      where: { userId },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }),

  /**
   * Get a specific webhook trigger by ID
   */
  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      const userId = parseInt(ctx.user.id as string);

      const webhook = await prisma.webhookTrigger.findFirst({
        where: {
          id: input.id,
          userId, // Ensure user owns this webhook
        },
      });

      if (!webhook) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Webhook trigger not found',
        });
      }

      return webhook;
    }),

  /**
   * Create a new webhook trigger
   */
  create: protectedProcedure
    .input(webhookTriggerInputSchema)
    .mutation(async ({ input, ctx }) => {
      const userId = parseInt(ctx.user.id as string);

      const { subscriberUrl, eventType, active, secret, eventTypeId } = input;

      try {
        const webhook = await prisma.webhookTrigger.create({
          data: {
            userId,
            subscriberUrl,
            eventType,
            active,
            secret,
            eventTypeId,
          },
        });

        return webhook;
      } catch (error) {
        console.error('Error creating webhook trigger:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to create webhook trigger',
        });
      }
    }),

  /**
   * Update an existing webhook trigger
   */
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        data: webhookTriggerInputSchema.partial(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const userId = parseInt(ctx.user.id as string);

      // Verify ownership
      const existingWebhook = await prisma.webhookTrigger.findFirst({
        where: {
          id: input.id,
          userId,
        },
      });

      if (!existingWebhook) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Webhook trigger not found',
        });
      }

      try {
        const webhook = await prisma.webhookTrigger.update({
          where: { id: input.id },
          data: input.data,
        });

        return webhook;
      } catch (error: any) {
        if (
          error.constructor.name === Prisma.PrismaClientKnownRequestError.name &&
          error.code === 'P2025'
        ) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Webhook trigger not found',
          });
        }

        console.error('Error updating webhook trigger:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update webhook trigger',
        });
      }
    }),

  /**
   * Delete a webhook trigger
   */
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const userId = parseInt(ctx.user.id as string);

      // Verify ownership
      const existingWebhook = await prisma.webhookTrigger.findFirst({
        where: {
          id: input.id,
          userId,
        },
      });

      if (!existingWebhook) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Webhook trigger not found',
        });
      }

      try {
        await prisma.webhookTrigger.delete({
          where: { id: input.id },
        });

        return { success: true, message: 'Webhook trigger deleted' };
      } catch (error: any) {
        if (
          error.constructor.name === Prisma.PrismaClientKnownRequestError.name &&
          error.code === 'P2025'
        ) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Webhook trigger not found',
          });
        }

        console.error('Error deleting webhook trigger:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to delete webhook trigger',
        });
      }
    }),

  /**
   * Test a webhook trigger by sending a test payload
   */
  test: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const userId = parseInt(ctx.user.id as string);

      // Verify ownership
      const webhook = await prisma.webhookTrigger.findFirst({
        where: {
          id: input.id,
          userId,
        },
      });

      if (!webhook) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Webhook trigger not found',
        });
      }

      try {
        // Create a test payload
        const testPayload = {
          event: webhook.eventType,
          triggerTime: new Date().toISOString(),
          data: {
            test: true,
            message: 'This is a test webhook delivery',
          },
        };

        // Send test webhook
        const response = await fetch(webhook.subscriberUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(webhook.secret && {
              'X-Webhook-Signature': webhook.secret, // Simplified for test
            }),
          },
          body: JSON.stringify(testPayload),
        });

        if (!response.ok) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: `Webhook test failed with status ${response.status}`,
          });
        }

        return {
          success: true,
          message: 'Test webhook sent successfully',
          statusCode: response.status,
        };
      } catch (error: any) {
        console.error('Error testing webhook:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: `Failed to test webhook: ${error.message}`,
        });
      }
    }),
});
