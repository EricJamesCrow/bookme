/**
 * Viewer Router
 *
 * Combines all authenticated (viewer) routers.
 * These procedures require a valid session.
 */

import { router } from '@/server/trpc';
import { eventTypesRouter } from './event-types';
import { bookingsRouter } from './bookings';
import { availabilityRouter } from './availability';
import { webhooksRouter } from './webhooks';

export const viewerRouter = router({
  eventTypes: eventTypesRouter,
  bookings: bookingsRouter,
  availability: availabilityRouter,
  webhooks: webhooksRouter,
});
