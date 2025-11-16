/**
 * Root tRPC Router
 *
 * This is the main router that combines all sub-routers.
 * It's exported as `appRouter` and used by the tRPC API handler.
 */

import { router } from '@/server/trpc';
import { viewerRouter } from './viewer/_router';
import { publicRouter } from './public/_router';

/**
 * Main application router
 *
 * Routes:
 * - viewer.*: Authenticated procedures (requires session)
 * - public.*: Public procedures (no authentication required)
 */
export const appRouter = router({
  viewer: viewerRouter,
  public: publicRouter,
});

// Export type definition of API for use in client
export type AppRouter = typeof appRouter;
