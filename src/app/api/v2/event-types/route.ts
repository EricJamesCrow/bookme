/**
 * REST API v2 - Event Types
 *
 * Public API endpoints for managing event types.
 *
 * GET    /api/v2/event-types - List all event types
 * POST   /api/v2/event-types - Create a new event type
 */

import { NextRequest } from 'next/server';
import { apiMiddleware, apiSuccess, apiError } from '@/lib/api-middleware';
import { API_KEY_SCOPES } from '@/lib/api-key';
import prisma from '@/lib/prisma';
import { EventTypesSchema } from '@/lib/validators/event-types';
import { ownsAvailability } from '@/lib/owns-availability';

/**
 * GET /api/v2/event-types
 * List all event types for the authenticated user
 */
export async function GET(request: NextRequest) {
  const middlewareResult = await apiMiddleware(request, [API_KEY_SCOPES.EVENT_TYPES_READ]);

  if (!middlewareResult.success) {
    return middlewareResult.response;
  }

  const { context, headers } = middlewareResult;

  try {
    const eventTypes = await prisma.eventType.findMany({
      where: { userId: context.userId },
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

    return apiSuccess(eventTypes, undefined, headers);
  } catch (error) {
    console.error('Error fetching event types:', error);
    return apiError('Failed to fetch event types', 500);
  }
}

/**
 * POST /api/v2/event-types
 * Create a new event type
 */
export async function POST(request: NextRequest) {
  const middlewareResult = await apiMiddleware(request, [API_KEY_SCOPES.EVENT_TYPES_WRITE]);

  if (!middlewareResult.success) {
    return middlewareResult.response;
  }

  const { context, headers } = middlewareResult;

  try {
    const body = await request.json();
    const validatedBody = EventTypesSchema.safeParse(body);

    if (!validatedBody.success) {
      let errors = {};
      validatedBody.error.issues.forEach((issue) => {
        errors = { ...errors, [issue.path[0]]: issue.message };
      });
      return apiError('Validation failed', 422, errors);
    }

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
    } = validatedBody.data;

    if (!(await ownsAvailability(context.userId, availabilityId))) {
      return apiError('Availability not found', 404);
    }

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
        userId: context.userId,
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

    return apiSuccess(eventType, undefined, headers);
  } catch (error: any) {
    console.error('Error creating event type:', error);

    // Handle unique constraint violations
    if (error.code === 'P2002') {
      return apiError(
        'Event type with this slug already exists',
        409,
        { field: error.meta?.target }
      );
    }

    return apiError('Failed to create event type', 500);
  }
}
