/**
 * REST API v2 - API Keys Management
 *
 * GET    /api/v2/api-keys - List all API keys for authenticated user
 * POST   /api/v2/api-keys - Create a new API key
 *
 * Note: This endpoint uses session authentication (NextAuth), not API key auth,
 * since it's used by the internal management UI.
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { generateApiKey, hashApiKey, API_KEY_SCOPES } from '@/lib/api-key';
import { z } from 'zod';

/**
 * Validation schema for creating API keys
 */
const CreateApiKeySchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  scopes: z.array(z.string()).min(1, 'At least one scope is required'),
  expiresAt: z.string().datetime().optional(),
});

/**
 * GET /api/v2/api-keys
 * List all API keys for the authenticated user
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized', statusCode: 401 },
        { status: 401 }
      );
    }

    const userId = parseInt(session.user.id as string);

    const apiKeys = await prisma.apiKey.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        scopes: true,
        expiresAt: true,
        lastUsedAt: true,
        createdAt: true,
        // Do NOT include hashedKey in response
      },
    });

    return NextResponse.json({
      data: apiKeys,
    });
  } catch (error) {
    console.error('Error fetching API keys:', error);
    return NextResponse.json(
      { error: 'Failed to fetch API keys', statusCode: 500 },
      { status: 500 }
    );
  }
}

/**
 * POST /api/v2/api-keys
 * Create a new API key for the authenticated user
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized', statusCode: 401 },
        { status: 401 }
      );
    }

    const userId = parseInt(session.user.id as string);

    const body = await request.json();
    const validatedBody = CreateApiKeySchema.safeParse(body);

    if (!validatedBody.success) {
      const errors: Record<string, string> = {};
      validatedBody.error.issues.forEach((issue) => {
        errors[issue.path[0]] = issue.message;
      });
      return NextResponse.json(
        { error: 'Validation failed', statusCode: 422, details: errors },
        { status: 422 }
      );
    }

    const { name, scopes, expiresAt } = validatedBody.data;

    // Validate scopes are valid
    const validScopes = Object.values(API_KEY_SCOPES);
    const invalidScopes = scopes.filter((scope) => !validScopes.includes(scope as any));

    if (invalidScopes.length > 0) {
      return NextResponse.json(
        {
          error: 'Invalid scopes provided',
          statusCode: 422,
          details: { invalidScopes },
        },
        { status: 422 }
      );
    }

    // Generate raw API key (shown once to user)
    const rawKey = generateApiKey('live');
    const hashedKey = hashApiKey(rawKey);

    // Create API key in database
    const apiKey = await prisma.apiKey.create({
      data: {
        name,
        hashedKey,
        scopes,
        userId,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
      select: {
        id: true,
        name: true,
        scopes: true,
        expiresAt: true,
        lastUsedAt: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        rawKey, // Only shown once
        apiKey, // Metadata for display
        message: 'API key created successfully. Save it now - you won\'t see it again!',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating API key:', error);
    return NextResponse.json(
      { error: 'Failed to create API key', statusCode: 500 },
      { status: 500 }
    );
  }
}
