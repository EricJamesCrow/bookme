/**
 * REST API v2 - Current User
 *
 * GET   /api/v2/users/me - Get current authenticated user
 * PATCH /api/v2/users/me - Update current user profile
 */

import { NextRequest } from 'next/server';
import { apiMiddleware, apiSuccess, apiError } from '@/lib/api-middleware';
import { API_KEY_SCOPES } from '@/lib/api-key';
import prisma from '@/lib/prisma';
import { z } from 'zod';

const UpdateUserSchema = z.object({
  name: z.string().optional(),
  email: z.string().email().optional(),
  username: z.string().min(3).optional(),
});

/**
 * GET /api/v2/users/me
 * Get the current authenticated user's information
 */
export async function GET(request: NextRequest) {
  const middlewareResult = await apiMiddleware(request, [API_KEY_SCOPES.USERS_READ]);

  if (!middlewareResult.success) {
    return middlewareResult.response;
  }

  const { context, headers } = middlewareResult;

  try {
    const user = await prisma.user.findUnique({
      where: { id: context.userId },
      select: {
        id: true,
        name: true,
        email: true,
        username: true,
        authProvider: true,
        createdAt: true,
        updatedAt: true,
        // Don't expose password or sensitive fields
      },
    });

    if (!user) {
      return apiError('User not found', 404);
    }

    return apiSuccess(user, undefined, headers);
  } catch (error) {
    console.error('Error fetching user:', error);
    return apiError('Failed to fetch user', 500);
  }
}

/**
 * PATCH /api/v2/users/me
 * Update the current user's profile
 */
export async function PATCH(request: NextRequest) {
  const middlewareResult = await apiMiddleware(request, [API_KEY_SCOPES.USERS_WRITE]);

  if (!middlewareResult.success) {
    return middlewareResult.response;
  }

  const { context, headers } = middlewareResult;

  try {
    const body = await request.json();
    const validatedBody = UpdateUserSchema.safeParse(body);

    if (!validatedBody.success) {
      let errors = {};
      validatedBody.error.issues.forEach((issue) => {
        errors = { ...errors, [issue.path[0]]: issue.message };
      });
      return apiError('Validation failed', 422, errors);
    }

    const updatedUser = await prisma.user.update({
      where: { id: context.userId },
      data: validatedBody.data,
      select: {
        id: true,
        name: true,
        email: true,
        username: true,
        authProvider: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return apiSuccess(updatedUser, undefined, headers);
  } catch (error: any) {
    // Handle unique constraint violations
    if (error.code === 'P2002') {
      const field = error.meta?.target?.[0] || 'field';
      return apiError(
        `This ${field} is already in use`,
        409,
        { field }
      );
    }

    console.error('Error updating user:', error);
    return apiError('Failed to update user', 500);
  }
}
