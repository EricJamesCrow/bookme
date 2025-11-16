/**
 * tRPC Client Setup
 *
 * This file configures the tRPC client for use in React components.
 * It provides type-safe hooks for all tRPC procedures.
 */

import { createTRPCReact } from '@trpc/react-query';
import { httpBatchLink } from '@trpc/client';
import { type AppRouter } from '@/server/routers/_app';
import superjson from 'superjson';

/**
 * Create typed tRPC React hooks
 */
export const trpc = createTRPCReact<AppRouter>();

/**
 * Get base URL for tRPC requests
 * - In browser: use relative path
 * - In server components: use full URL
 */
function getBaseUrl() {
  if (typeof window !== 'undefined') {
    // browser should use relative url
    return '';
  }
  // assume localhost in development
  if (process.env.VERCEL_URL) {
    // SSR should use vercel url
    return `https://${process.env.VERCEL_URL}`;
  }
  // dev SSR should use localhost
  return `http://localhost:${process.env.PORT ?? 3000}`;
}

/**
 * Create tRPC client
 * Used in the Provider
 */
export function createTRPCClient() {
  return trpc.createClient({
    transformer: superjson,
    links: [
      httpBatchLink({
        url: `${getBaseUrl()}/api/trpc`,
        // You can pass custom headers here
        headers() {
          return {
            // Include credentials for session cookies
            credentials: 'include',
          };
        },
      }),
    ],
  });
}
