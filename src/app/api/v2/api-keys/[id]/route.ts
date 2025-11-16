/**
 * REST API v2 - API Key by ID
 *
 * DELETE /api/v2/api-keys/:id - Delete (revoke) an API key
 *
 * Note: This endpoint uses session authentication (NextAuth), not API key auth,
 * since it's used by the internal management UI.
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

/**
 * DELETE /api/v2/api-keys/:id
 * Revoke an API key
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized', statusCode: 401 },
        { status: 401 }
      );
    }

    const userId = parseInt(session.user.id as string);

    // Verify the API key belongs to this user
    const existingKey = await prisma.apiKey.findFirst({
      where: {
        id: params.id,
        userId,
      },
    });

    if (!existingKey) {
      return NextResponse.json(
        { error: 'API key not found', statusCode: 404 },
        { status: 404 }
      );
    }

    // Delete the API key
    await prisma.apiKey.delete({
      where: { id: params.id },
    });

    return NextResponse.json({
      message: 'API key revoked successfully',
    });
  } catch (error) {
    console.error('Error deleting API key:', error);
    return NextResponse.json(
      { error: 'Failed to revoke API key', statusCode: 500 },
      { status: 500 }
    );
  }
}
