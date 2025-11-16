/**
 * API Key Management Utilities
 *
 * Handles generation, hashing, and verification of API keys for REST API v2.
 * API keys are hashed using SHA-256 before storage for security.
 */

import crypto from 'crypto';
import prisma from '@/lib/prisma';

/**
 * Scopes available for API keys
 */
export const API_KEY_SCOPES = {
  // Bookings
  BOOKINGS_READ: 'bookings:read',
  BOOKINGS_WRITE: 'bookings:write',

  // Event Types
  EVENT_TYPES_READ: 'event-types:read',
  EVENT_TYPES_WRITE: 'event-types:write',

  // Availability
  AVAILABILITY_READ: 'availability:read',
  AVAILABILITY_WRITE: 'availability:write',

  // Webhooks
  WEBHOOKS_READ: 'webhooks:read',
  WEBHOOKS_WRITE: 'webhooks:write',

  // Users
  USERS_READ: 'users:read',
  USERS_WRITE: 'users:write',

  // Admin (full access)
  ADMIN: 'admin',
} as const;

export type ApiKeyScope = (typeof API_KEY_SCOPES)[keyof typeof API_KEY_SCOPES];

/**
 * Generate a secure random API key
 * Format: bm_live_xxxx or bm_test_xxxx (bm = BookMe)
 *
 * @param environment - 'live' or 'test'
 * @returns The raw API key (to be shown once to the user)
 */
export function generateApiKey(environment: 'live' | 'test' = 'live'): string {
  const randomBytes = crypto.randomBytes(32);
  const key = randomBytes.toString('base64url'); // URL-safe base64
  return `bm_${environment}_${key}`;
}

/**
 * Hash an API key using SHA-256
 * Only hashed keys are stored in the database
 *
 * @param apiKey - The raw API key
 * @returns The hashed key
 */
export function hashApiKey(apiKey: string): string {
  return crypto.createHash('sha256').update(apiKey).digest('hex');
}

/**
 * Verify an API key against the database
 * Returns the API key record if valid, null otherwise
 *
 * @param apiKey - The raw API key to verify
 * @returns The API key record with user/team, or null if invalid
 */
export async function verifyApiKey(apiKey: string) {
  const hashedKey = hashApiKey(apiKey);

  const apiKeyRecord = await prisma.apiKey.findUnique({
    where: { hashedKey },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          username: true,
          name: true,
        },
      },
      team: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
    },
  });

  if (!apiKeyRecord) {
    return null;
  }

  // Check if key is expired
  if (apiKeyRecord.expiresAt && apiKeyRecord.expiresAt < new Date()) {
    return null;
  }

  // Update last used timestamp (fire and forget)
  prisma.apiKey
    .update({
      where: { id: apiKeyRecord.id },
      data: { lastUsedAt: new Date() },
    })
    .catch((error) => {
      console.error('Failed to update API key last used time:', error);
    });

  return apiKeyRecord;
}

/**
 * Check if an API key has a specific scope
 *
 * @param scopes - The scopes associated with the API key
 * @param requiredScope - The scope to check for
 * @returns True if the key has the required scope
 */
export function hasScope(scopes: string[], requiredScope: ApiKeyScope): boolean {
  // Admin scope grants all permissions
  if (scopes.includes(API_KEY_SCOPES.ADMIN)) {
    return true;
  }

  // Check for wildcard scopes (e.g., "bookings:*" grants all booking scopes)
  const [resource] = requiredScope.split(':');
  const wildcardScope = `${resource}:*`;
  if (scopes.includes(wildcardScope)) {
    return true;
  }

  // Check for exact scope match
  return scopes.includes(requiredScope);
}

/**
 * Create a new API key
 *
 * @param params - API key creation parameters
 * @returns The created API key record and the raw key (shown once)
 */
export async function createApiKey(params: {
  name: string;
  userId?: number;
  teamId?: number;
  scopes: ApiKeyScope[];
  expiresAt?: Date;
  environment?: 'live' | 'test';
}) {
  const rawKey = generateApiKey(params.environment);
  const hashedKey = hashApiKey(rawKey);

  const apiKey = await prisma.apiKey.create({
    data: {
      name: params.name,
      hashedKey,
      userId: params.userId,
      teamId: params.teamId,
      scopes: params.scopes,
      expiresAt: params.expiresAt,
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          username: true,
          name: true,
        },
      },
      team: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
    },
  });

  return {
    apiKey,
    rawKey, // This should only be shown once to the user
  };
}

/**
 * Revoke an API key (delete it)
 *
 * @param keyId - The ID of the API key to revoke
 * @param userId - The user ID (for authorization)
 * @returns True if revoked successfully
 */
export async function revokeApiKey(keyId: string, userId: number): Promise<boolean> {
  try {
    await prisma.apiKey.delete({
      where: {
        id: keyId,
        userId, // Ensure user owns this key
      },
    });
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * List all API keys for a user or team
 *
 * @param params - Filter parameters
 * @returns Array of API key records (without raw keys)
 */
export async function listApiKeys(params: { userId?: number; teamId?: number }) {
  return await prisma.apiKey.findMany({
    where: {
      ...(params.userId && { userId: params.userId }),
      ...(params.teamId && { teamId: params.teamId }),
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}
