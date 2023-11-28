import * as z from "zod"

export const EventTypesSchema = z.object({
    title: z.string().min(1, "Please enter a title."),
    location: z.string().min(1, "Please enter a location."),
    duration: z.number().min(1, "Please enter a duration."),
    description: z.string()
    .max(255, "Please enter a description that is less than 255 characters.")
    .optional(),
    hidden: z.boolean().optional(),
    timeZone: z.string().min(1, "Please enter a time zone."),
    availabilityId: z.number().min(1, "Please enter an availability id."),
    periodStartDate: z.string().min(1, "Please enter a period start date."),
    periodEndDate: z.string().min(1, "Please enter a period end date."),
    userId: z.number().min(1, "Please enter a user id."),
});