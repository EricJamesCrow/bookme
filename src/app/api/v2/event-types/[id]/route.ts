/**
 * REST API v2 - Event Type by ID
 *
 * GET    /api/v2/event-types/:id - Get event type details
 * PATCH  /api/v2/event-types/:id - Update event type
 * DELETE /api/v2/event-types/:id - Delete event type
 */

import { NextRequest } from 'next/server';
import { apiMiddleware, apiSuccess, apiError } from '@/lib/api-middleware';
import { API_KEY_SCOPES } from '@/lib/api-key';
import prisma from '@/lib/prisma';
import { EventTypesSchema } from '@/lib/validators/event-types';
import { Prisma } from '@prisma/client';

/**
 * GET /api/v2/event-types/:id
 * Get a specific event type by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const middlewareResult = await apiMiddleware(request, [API_KEY_SCOPES.EVENT_TYPES_READ]);

  if (!middlewareResult.success) {
    return middlewareResult.response;
  }

  const { context, headers } = middlewareResult;

  try {
    const eventType = await prisma.eventType.findFirst({
      where: {
        id: Number(params.id),
        userId: context.userId, // Ensure user owns this event type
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
      return apiError('Event type not found', 404);
    }

    return apiSuccess(eventType, undefined, headers);
  } catch (error) {
    console.error('Error fetching event type:', error);
    return apiError('Failed to fetch event type', 500);
  }
}

/**
 * PATCH /api/v2/event-types/:id
 * Update an existing event type
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const middlewareResult = await apiMiddleware(request, [
    API_KEY_SCOPES.EVENT_TYPES_WRITE,
  ]);

  if (!middlewareResult.success) {
    return middlewareResult.response;
  }

  const { context, headers } = middlewareResult;

  try {
    // Verify ownership
    const existingEventType = await prisma.eventType.findFirst({
      where: {
        id: Number(params.id),
        userId: context.userId,
      },
    });

    if (!existingEventType) {
      return apiError('Event type not found', 404);
    }

    const body = await request.json();
    const validatedBody = EventTypesSchema.partial().safeParse(body);

    if (!validatedBody.success) {
      let errors = {};
      validatedBody.error.issues.forEach((issue) => {
        errors = { ...errors, [issue.path[0]]: issue.message };
      });
      return apiError('Validation failed', 422, errors);
    }

    const { locations, ...props } = validatedBody.data;

    // Handle location updates
    let locationUpdateData = {};
    if (locations !== undefined) {
      locationUpdateData = {
        locations: {
          // Delete all existing locations
          deleteMany: {},
          // Create new locations
          create: locations.map((location) => ({
            type: location.type,
            details: location.details,
          })),
        },
      };
    }

    const updatedEventType = await prisma.eventType.update({
      where: { id: Number(params.id) },
      data: {
        ...props,
        ...locationUpdateData,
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

    return apiSuccess(updatedEventType, undefined, headers);
  } catch (error) {
    console.error('Error updating event type:', error);
    return apiError('Failed to update event type', 500);
  }
}

/**
 * DELETE /api/v2/event-types/:id
 * Delete an event type
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const middlewareResult = await apiMiddleware(request, [
    API_KEY_SCOPES.EVENT_TYPES_WRITE,
  ]);

  if (!middlewareResult.success) {
    return middlewareResult.response;
  }

  const { context, headers } = middlewareResult;

  try {
    // Verify ownership
    const existingEventType = await prisma.eventType.findFirst({
      where: {
        id: Number(params.id),
        userId: context.userId,
      },
    });

    if (!existingEventType) {
      return apiError('Event type not found', 404);
    }

    await prisma.eventType.delete({
      where: { id: Number(params.id) },
    });

    return apiSuccess({ message: 'Event type deleted successfully' }, undefined, headers);
  } catch (error: any) {
    if (
      error.constructor.name === Prisma.PrismaClientKnownRequestError.name &&
      error.code === 'P2025'
    ) {
      return apiError('Event type not found', 404);
    }

    console.error('Error deleting event type:', error);
    return apiError('Failed to delete event type', 500);
  }
}
