import * as z from "zod"
import { EventTypeColor } from "@prisma/client";

const jsonObjectSchema = z.union([z.record(z.any()), z.array(z.any())]);

const ZodEventTypeColor = z.nativeEnum(EventTypeColor).transform(val => val as EventTypeColor).optional();

export const EventTypesSchema = z.object({
    title: z.string().min(1, "Please enter a title."),
    slug: z.string().min(1, "Please enter a slug."),
    color: ZodEventTypeColor,
    locations: jsonObjectSchema.optional(), 
    duration: z.number().min(1, "Please enter a duration."),
    description: z.string()
    .max(255, "Please enter a description that is less than 255 characters.")
    .optional(),
    hidden: z.boolean().optional(),
    timeZone: z.string().min(1, "Please enter a time zone."),
    availabilityId: z.number().min(1, "Please enter an availability id."),
    periodStartDate: z.string().min(1, "Please enter a period start date."),
    periodEndDate: z.string().min(1, "Please enter a period end date."),
    minimumBookingNotice: z.number().optional(),
    beforeEventBuffer: z.number().optional(),
    afterEventBuffer: z.number().optional(),
    disableGuests: z.boolean().optional(),
    schedulingType: z.string().optional(),
    customInputs: z.array(z.any()).optional(),
    userId: z.number().min(1, "Please enter a user id."),
});