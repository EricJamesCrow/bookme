/** @format */

import * as z from "zod";
import {
  PeriodType,
  EventTypeCustomInputType,
  SchedulingType,
  LocationType,
} from "@prisma/client";

const ZodPeriodTypeColor = z
  .nativeEnum(PeriodType)
  .transform((val) => val as PeriodType)
  .optional();

const ZodSchedulingType = z
  .nativeEnum(SchedulingType)
  .transform((val) => val as SchedulingType)
  .optional();

const ZodEventTypeCustomInputType = z.nativeEnum(EventTypeCustomInputType);

const ZodLocationType = z.nativeEnum(LocationType);

const LocationSchema = z.object({
  type: ZodLocationType,
  details: z.record(z.any()),
});

const EventTypeCustomInputSchema = z.object({
  id: z.number().int(), // Assuming id validation is not needed since it's auto-generated
  eventTypeId: z.number().int().min(1, "Please enter a valid event type ID."),
  label: z.string().min(1, "Please enter a label."),
  type: ZodEventTypeCustomInputType,
  options: z.union([z.string(), z.array(z.string()), z.null()]).optional(), // If options is a JSON field that can be string or array or null
  required: z.boolean(),
  placeholder: z.string().optional(), // .default("") is not needed here as it's handled by Prisma during the actual database operation
});

export const EventTypesSchema = z.object({
  title: z.string().min(1, "Please enter a title."),
  // slug: z.string().min(1, "Please enter a slug."),
  slug: z.string(),
  color: z.string(),
  locations: z.array(LocationSchema).optional(),
  duration: z.number().min(1, "Please enter a duration."),
  description: z
    .string()
    .max(255, "Please enter a description that is less than 255 characters.")
    .optional(),
  hidden: z.boolean().optional(),
  timeZone: z.string().min(1, "Please enter a time zone."),
  lock_timezone: z.boolean().optional(),
  availabilityId: z.number().min(1, "Please enter an availability id."),
  periodStartDate: z.string({
    required_error: "Please enter a period start date.",
  }),
  periodEndDate: z.string({
    required_error: "Please enter a period end date.",
  }),
  minimumBookingNotice: z.number().optional(),
  maximumBookingNotice: z.number().optional(),
  beforeEventBuffer: z.number().optional(),
  afterEventBuffer: z.number().optional(),
  disableGuests: z.boolean().optional(),
  schedulingType: ZodSchedulingType,
  customInputs: z.array(EventTypeCustomInputSchema).optional(),
  userId: z.number().min(1, "Please enter a user id."),
  period_type: ZodPeriodTypeColor,
  daily_events_limit: z.number().optional(),
  spot_step: z.number().optional(),
  guests_allowed: z.boolean().optional(),
  invitees_limit: z.number().optional(),
});

export type TEventTypesSchema = z.infer<typeof EventTypesSchema>;
