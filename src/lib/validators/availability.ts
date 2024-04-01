/** @format */

import * as z from "zod";

export const AvailabilitySchema = z.object({
  userId: z.number().min(1, "Please enter a user id."),
  days: z.array(z.number()),
  startTime: z.string().min(1, "Please enter a start time."),
  endTime: z.string().min(1, "Please enter an end time."),
});

export const PatchAvailabilitySchema = z.object({
  days: z.array(z.number()).optional(),
  startTime: z.string().min(1, "Please enter a start time.").optional(),
  endTime: z.string().min(1, "Please enter an end time.").optional(),
});
