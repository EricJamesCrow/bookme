/**
 * API Middleware for REST API v2
 *
 * Handles authentication, rate limiting, and common API functionality.
 */

import { NextResponse } from 'next/server';
import { verifyApiKey, hasScope, type ApiKeyScope } from './api-key';
import { rateLimitMiddleware, RATE_LIMITS, getIdentifier } from './rate-limit';

/**
 * API Error Response
 */
export interface ApiErrorResponse {
  error: string;
  statusCode: number;
  details?: any;
}

/**
 * API Success Response
 */
export interface ApiSuccessResponse<T = any> {
  data: T;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
  };
}

/**
 * Authenticated context after middleware
 */
export interface AuthContext {
  userId: number;
  teamId?: number;
  apiKeyId?: string;
  scopes: string[];
}

/**
 * Extract API key from request headers
 * Supports both "Authorization: Bearer {key}" and "X-API-Key: {key}"
 */
function extractApiKey(request: Request): string | null {
  // Check Authorization header
  const authHeader = request.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  // Check X-API-Key header
  const apiKeyHeader = request.headers.get('x-api-key');
  if (apiKeyHeader) {
    return apiKeyHeader;
  }

  return null;
}

/**
 * Authentication middleware for REST API v2
 * Validates API key and sets up auth context
 *
 * @param request - The incoming request
 * @param requiredScopes - Optional scopes required for this endpoint
 * @returns Auth context or error response
 */
export async function authenticate(
  request: Request,
  requiredScopes?: ApiKeyScope[]
): Promise<
  | { success: true; context: AuthContext }
  | { success: false; response: NextResponse }
> {
  const apiKey = extractApiKey(request);

  if (!apiKey) {
    return {
      success: false,
      response: NextResponse.json(
        {
          error: 'Missing API key. Provide via Authorization header or X-API-Key header.',
          statusCode: 401,
        } as ApiErrorResponse,
        { status: 401 }
      ),
    };
  }

  const apiKeyRecord = await verifyApiKey(apiKey);

  if (!apiKeyRecord) {
    return {
      success: false,
      response: NextResponse.json(
        {
          error: 'Invalid or expired API key',
          statusCode: 401,
        } as ApiErrorResponse,
        { status: 401 }
      ),
    };
  }

  // Check required scopes
  if (requiredScopes && requiredScopes.length > 0) {
    const missingScopes = requiredScopes.filter(
      (scope) => !hasScope(apiKeyRecord.scopes, scope)
    );

    if (missingScopes.length > 0) {
      return {
        success: false,
        response: NextResponse.json(
          {
            error: 'Insufficient permissions',
            statusCode: 403,
            details: {
              required: requiredScopes,
              missing: missingScopes,
            },
          } as ApiErrorResponse,
          { status: 403 }
        ),
      };
    }
  }

  return {
    success: true,
    context: {
      userId: apiKeyRecord.userId!,
      teamId: apiKeyRecord.teamId || undefined,
      apiKeyId: apiKeyRecord.id,
      scopes: apiKeyRecord.scopes,
    },
  };
}

/**
 * Rate limiting middleware for REST API v2
 *
 * @param request - The incoming request
 * @param context - Auth context (optional)
 * @returns Rate limit result or error response
 */
export function checkApiRateLimit(
  request: Request,
  context?: AuthContext
): { allowed: true } | { allowed: false; response: NextResponse } {
  const identifier = getIdentifier(request, context?.apiKeyId, context?.userId);
  const config = context?.apiKeyId ? RATE_LIMITS.API_KEY : RATE_LIMITS.PUBLIC;

  const { headers, rateLimited, retryAfter } = rateLimitMiddleware(identifier, config);

  if (rateLimited) {
    return {
      allowed: false,
      response: NextResponse.json(
        {
          error: 'Rate limit exceeded',
          statusCode: 429,
          details: {
            limit: headers['X-RateLimit-Limit'],
            retryAfter,
          },
        } as ApiErrorResponse,
        {
          status: 429,
          headers: headers as HeadersInit,
        }
      ),
    };
  }

  return { allowed: true };
}

/**
 * Combined middleware that handles auth and rate limiting
 *
 * @param request - The incoming request
 * @param requiredScopes - Optional scopes required for this endpoint
 * @returns Auth context with rate limit headers or error response
 */
export async function apiMiddleware(
  request: Request,
  requiredScopes?: ApiKeyScope[]
): Promise<
  | { success: true; context: AuthContext; headers: Record<string, string> }
  | { success: false; response: NextResponse }
> {
  // Authenticate
  const authResult = await authenticate(request, requiredScopes);

  if (!authResult.success) {
    return authResult;
  }

  // Rate limit
  const rateLimitResult = checkApiRateLimit(request, authResult.context);

  if (!rateLimitResult.allowed) {
    return {
      success: false,
      response: rateLimitResult.response,
    };
  }

  // Get rate limit headers
  const identifier = getIdentifier(
    request,
    authResult.context.apiKeyId,
    authResult.context.userId
  );
  const config = authResult.context.apiKeyId
    ? RATE_LIMITS.API_KEY
    : RATE_LIMITS.USER;
  const { headers } = rateLimitMiddleware(identifier, config);

  return {
    success: true,
    context: authResult.context,
    headers,
  };
}

/**
 * Standard success response helper
 */
export function apiSuccess<T = any>(
  data: T,
  meta?: ApiSuccessResponse<T>['meta'],
  headers?: HeadersInit
): NextResponse {
  return NextResponse.json(
    {
      data,
      ...(meta && { meta }),
    } as ApiSuccessResponse<T>,
    {
      status: 200,
      headers,
    }
  );
}

/**
 * Standard error response helper
 */
export function apiError(
  error: string,
  statusCode: number = 500,
  details?: any
): NextResponse {
  return NextResponse.json(
    {
      error,
      statusCode,
      ...(details && { details }),
    } as ApiErrorResponse,
    { status: statusCode }
  );
}
