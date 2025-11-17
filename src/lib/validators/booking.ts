/** @format */

import * as z from "zod";

export const BookingFormSchema = z.object({
  name: z.string().min(1, "Please enter your name."),
  email: z.string().email("Please enter a valid email address."),
  message: z
    .string()
    .max(255, "Please enter a message that is less than 255 characters.")
    .optional(),
  attendees: z
    .array(z.string().email("Please enter valid email addresses.")) // TODO: Have it output email error from array.
    .max(10, "You can only add up to 10 guest email addresses.")
    .optional()
    .refine((emails) => {
      if (!emails) return true;
      const uniqueEmails = new Set(emails);
      return uniqueEmails.size === emails.length;
    }, "Each email address must be unique."),
});

const AttendeeSchema = z.object({
  name: z.string().min(1, "Please enter the attendee's name."),
  email: z.string().email("Please enter a valid email address."),
});

export type Attendee = z.infer<typeof AttendeeSchema>;

export const BackendBookingSchema = z
  .object({
    eventTypeId: z.number().int().min(1, "Please enter an event type id."),
    timeZone: z.string().min(1, "Please enter a time zone."),
    startTime: z.string().min(1, "Please enter a start time."),
    endTime: z.string().min(1, "Please enter an end time."),
    message: z
      .string()
      .max(255, "Please enter a message that is less than 255 characters.")
      .optional(),
    attendees: z
      .array(AttendeeSchema)
      .min(1, "Please add at least one attendee.")
      .max(10, "You can only add up to 10 attendees."),
  })
  .refine(
    (data) => {
      return new Date(data.startTime) < new Date(data.endTime);
    },
    {
      message: "Start time must be before end time.",
      path: ["endTime"],
    },
  );

export type BookingForm = z.infer<typeof BookingFormSchema>;

export const RescheduleBookingSchema = z
  .object({
    newStartTime: z.string().datetime("Please enter a valid ISO datetime."),
    newEndTime: z.string().datetime("Please enter a valid ISO datetime."),
    rescheduleReason: z
      .string()
      .max(255, "Reason must be less than 255 characters.")
      .optional(),
  })
  .refine(
    (data) => {
      return new Date(data.newStartTime) < new Date(data.newEndTime);
    },
    {
      message: "New start time must be before new end time.",
      path: ["newEndTime"],
    },
  );

export type RescheduleBooking = z.infer<typeof RescheduleBookingSchema>;
