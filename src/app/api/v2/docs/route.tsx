/**
 * REST API v2 - Documentation
 *
 * Interactive API documentation for BookMe REST API v2
 */

import { NextResponse } from 'next/server';

const API_DOCUMENTATION = {
  openapi: '3.0.0',
  info: {
    title: 'BookMe API',
    version: '2.0.0',
    description:
      'BookMe REST API v2 - A powerful scheduling platform API for managing event types, bookings, and availability.',
    contact: {
      name: 'BookMe API Support',
      url: 'https://github.com/yourusername/bookme',
    },
  },
  servers: [
    {
      url: 'https://yourdomain.com/api/v2',
      description: 'Production server',
    },
    {
      url: 'http://localhost:3000/api/v2',
      description: 'Development server',
    },
  ],
  components: {
    securitySchemes: {
      ApiKey: {
        type: 'apiKey',
        in: 'header',
        name: 'Authorization',
        description: 'API key authentication. Format: Bearer {your-api-key}',
      },
      ApiKeyHeader: {
        type: 'apiKey',
        in: 'header',
        name: 'X-API-Key',
        description: 'Alternative API key header',
      },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          error: {
            type: 'string',
            description: 'Error message',
          },
          statusCode: {
            type: 'number',
            description: 'HTTP status code',
          },
          details: {
            type: 'object',
            description: 'Additional error details',
          },
        },
      },
      EventType: {
        type: 'object',
        properties: {
          id: { type: 'number' },
          title: { type: 'string' },
          slug: { type: 'string' },
          duration: { type: 'number', description: 'Duration in minutes' },
          description: { type: 'string' },
          color: { type: 'string' },
          hidden: { type: 'boolean' },
          timeZone: { type: 'string' },
          minimumBookingNotice: {
            type: 'number',
            description: 'Minimum booking notice in seconds',
          },
          beforeEventBuffer: {
            type: 'number',
            description: 'Buffer time before event in minutes',
          },
          afterEventBuffer: {
            type: 'number',
            description: 'Buffer time after event in minutes',
          },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'number' },
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          username: { type: 'string' },
          authProvider: { type: 'string', enum: ['CREDENTIALS', 'GOOGLE', 'MICROSOFT'] },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  },
  security: [{ ApiKey: [] }, { ApiKeyHeader: [] }],
  paths: {
    '/event-types': {
      get: {
        summary: 'List all event types',
        description: 'Get all event types for the authenticated user',
        tags: ['Event Types'],
        security: [{ ApiKey: [] }],
        parameters: [],
        responses: {
          '200': {
            description: 'Successful response',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/EventType' },
                    },
                  },
                },
              },
            },
          },
          '401': {
            description: 'Unauthorized',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' },
              },
            },
          },
          '429': {
            description: 'Rate limit exceeded',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' },
              },
            },
          },
        },
      },
      post: {
        summary: 'Create a new event type',
        description: 'Create a new event type for the authenticated user',
        tags: ['Event Types'],
        security: [{ ApiKey: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/EventType' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Event type created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: { $ref: '#/components/schemas/EventType' },
                  },
                },
              },
            },
          },
          '422': {
            description: 'Validation error',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' },
              },
            },
          },
        },
      },
    },
    '/event-types/{id}': {
      get: {
        summary: 'Get event type by ID',
        description: 'Get a specific event type by ID',
        tags: ['Event Types'],
        security: [{ ApiKey: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'number' },
          },
        ],
        responses: {
          '200': {
            description: 'Successful response',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: { $ref: '#/components/schemas/EventType' },
                  },
                },
              },
            },
          },
          '404': {
            description: 'Event type not found',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' },
              },
            },
          },
        },
      },
      patch: {
        summary: 'Update event type',
        description: 'Update an existing event type',
        tags: ['Event Types'],
        security: [{ ApiKey: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'number' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/EventType' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Event type updated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: { $ref: '#/components/schemas/EventType' },
                  },
                },
              },
            },
          },
          '404': {
            description: 'Event type not found',
          },
        },
      },
      delete: {
        summary: 'Delete event type',
        description: 'Delete an event type',
        tags: ['Event Types'],
        security: [{ ApiKey: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'number' },
          },
        ],
        responses: {
          '200': {
            description: 'Event type deleted',
          },
          '404': {
            description: 'Event type not found',
          },
        },
      },
    },
    '/users/me': {
      get: {
        summary: 'Get current user',
        description: 'Get the authenticated user information',
        tags: ['Users'],
        security: [{ ApiKey: [] }],
        responses: {
          '200': {
            description: 'Successful response',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: { $ref: '#/components/schemas/User' },
                  },
                },
              },
            },
          },
        },
      },
      patch: {
        summary: 'Update current user',
        description: 'Update the authenticated user profile',
        tags: ['Users'],
        security: [{ ApiKey: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  email: { type: 'string', format: 'email' },
                  username: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'User updated',
          },
          '422': {
            description: 'Validation error',
          },
        },
      },
    },
  },
  tags: [
    {
      name: 'Event Types',
      description: 'Manage event types',
    },
    {
      name: 'Bookings',
      description: 'Manage bookings',
    },
    {
      name: 'Availability',
      description: 'Manage availability schedules',
    },
    {
      name: 'Webhooks',
      description: 'Manage webhook triggers',
    },
    {
      name: 'Users',
      description: 'User management',
    },
  ],
};

export async function GET() {
  return NextResponse.json(API_DOCUMENTATION, {
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
