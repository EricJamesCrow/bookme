/** @format */

import prisma from "@/lib/prisma";

// An event type may only use a schedule of the same user. Without this check,
// the response would show another user's working hours.
export async function ownsAvailability(
  userId: number,
  availabilityId: number,
): Promise<boolean> {
  const availability = await prisma.availability.findFirst({
    where: { id: availabilityId, userId },
    select: { id: true },
  });
  return availability !== null;
}
