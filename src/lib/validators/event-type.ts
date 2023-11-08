import * as z from "zod"

export const EventDetailsSchema = z.object({
    name: z.string().min(1, "Please enter your name."),
    email: z.string()
    .email("Please enter a valid email address."),
    message: z.string()
    .max(255, "Please enter a message that is less than 255 characters.")
    .optional(),
    guestEmails: z.array(z.string().email("Please enter valid email addresses.")) // TODO: Have it output email error from array.
    .max(10, "You can only add up to 10 guest email addresses.")
    .optional().refine(emails => {
        if(!emails) return true;
        const uniqueEmails = new Set(emails);
        return uniqueEmails.size === emails.length;
      }, "Each email address must be unique."),
});

export type TEventDetailsSchema = z.infer<typeof EventDetailsSchema>