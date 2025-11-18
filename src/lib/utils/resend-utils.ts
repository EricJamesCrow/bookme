/** @format */

import { createEvent } from "ics";

// emails
import { Resend } from "resend";
import { ConfirmationEmail } from "@/components/email/confirmation-email";
import { RescheduleConfirmationEmail } from "@/components/email/reschedule-confirmation-email";
import { RescheduleNotificationEmail } from "@/components/email/reschedule-notification-email";

// types
import { Attendee, Booking } from "@prisma/client";

type EventType = {
  title: string;
  user: {
    name: string | null;
  };
};

export function formatDateTime(
  date: Date,
  timeZone: string,
): { formattedDate: string; formattedTime: string } {
  const optionsDate: Intl.DateTimeFormatOptions = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone, // Apply timezone to date
  };
  const optionsTime: Intl.DateTimeFormatOptions = {
    hour: "numeric",
    minute: "numeric",
    hour12: true,
    timeZoneName: "short",
    timeZone, // Apply timezone to time
  };

  // The date object is formatted directly without conversion to a local string
  const formattedDate: string = new Intl.DateTimeFormat(
    "en-US",
    optionsDate,
  ).format(date);
  const formattedTime: string = new Intl.DateTimeFormat(
    "en-US",
    optionsTime,
  ).format(date);

  return { formattedDate, formattedTime };
}

export function formatTitle(title: string): string {
  return title.replace(/-/g, " ");
}

function formatICSDate(date: Date): [number, number, number, number, number] {
  return [
    date.getUTCFullYear(),
    date.getUTCMonth() + 1, // months are 0-indexed
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes(),
  ];
}

async function sendConfirmationEmail(
  attendees: Attendee[],
  eventTypeTitle: string,
  eventTypeCreator: string,
  formattedDate: string,
  formattedTime: string,
  email: string,
  name: string,
  startTime: Date,
  endTime: Date,
) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  // Generate ICS file content
  const event = {
    start: formatICSDate(startTime),
    end: formatICSDate(endTime),
    title: `${eventTypeTitle} with ${eventTypeCreator}`,
    method: "REQUEST",
    organizer: { name: eventTypeCreator, email: "no-reply@crowdevelopment.io" },
    attendees: attendees.map((attendee) => ({
      email: attendee.email,
      name: attendee.name,
    })),
    description: `Event Name: ${eventTypeTitle}\nDate & Time: ${formattedDate} at ${formattedTime}\n\nNeed to make changes to this event?\nCancel: [Cancellation URL]\nReschedule: [Rescheduling URL]\n`,
  };

  const { error, value: icsFile } = createEvent(event);

  if (error || !icsFile) {
    console.log("Error generating .ics file:", error);
    return;
  }

  const icsBuffer = Buffer.from(icsFile, "utf-8");

  const subject = `Confirmed: ${eventTypeTitle} with ${eventTypeCreator} on ${formattedDate}`;

  await resend.emails.send({
    from: "bookme@crowdevelopment.io",
    to: email,
    subject: subject,
    react: ConfirmationEmail({
      attendee: name,
      eventTypeTitle: eventTypeTitle,
      eventTypeCreator: eventTypeCreator,
      date: formattedDate,
      time: formattedTime,
    }),
    attachments: [
      {
        filename: "invite.ics",
        content: icsBuffer,
      },
    ],
  });
}

export async function sendConfirmationEmails(
  booking: Booking & {
    attendees: Attendee[];
    eventType: EventType;
  },
) {
  const { attendees, eventType, startTime, endTime } = booking;

  for (const attendee of attendees) {
    const { title, user } = eventType;
    const { name, email, timeZone } = attendee;
    const { formattedDate, formattedTime } = formatDateTime(
      startTime,
      timeZone,
    );
    const formattedTitle = formatTitle(title);
    const eventTypeCreator = user.name as string;

    try {
      await sendConfirmationEmail(
        attendees,
        formattedTitle,
        eventTypeCreator,
        formattedDate,
        formattedTime,
        email,
        name,
        startTime,
        endTime,
      );
    } catch (error) {
      console.error("Error sending confirmation email:", error);
    }
  }
}

/**
 * Send reschedule notification emails
 *
 * @param booking - Updated booking with new times
 * @param previousStartTime - Previous start time
 * @param previousEndTime - Previous end time
 * @param rescheduledBy - Who initiated the reschedule
 */
export async function sendRescheduleEmails(
  booking: Booking & {
    attendees: Attendee[];
    eventType: EventType;
    user: {
      name: string | null;
      email: string;
    } | null;
  },
  previousStartTime: Date,
  previousEndTime: Date,
  rescheduledBy: "HOST" | "ATTENDEE" = "ATTENDEE",
) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { attendees, eventType, startTime, endTime, user } = booking;
  const eventTypeCreator = user?.name || "Event Host";
  const formattedTitle = formatTitle(eventType.title);

  for (const attendee of attendees) {
    const { name, email, timeZone } = attendee;

    // Format previous time
    const { formattedDate: prevDate, formattedTime: prevTime } =
      formatDateTime(previousStartTime, timeZone);

    // Format new time
    const { formattedDate: newDate, formattedTime: newTime } = formatDateTime(
      startTime,
      timeZone,
    );

    try {
      // Generate updated ICS file
      const event = {
        start: formatICSDate(startTime),
        end: formatICSDate(endTime),
        title: `${formattedTitle} with ${eventTypeCreator}`,
        method: "REQUEST",
        sequence: 1, // Increment sequence for updates
        organizer: {
          name: eventTypeCreator,
          email: "no-reply@crowdevelopment.io",
        },
        attendees: attendees.map((a) => ({
          email: a.email,
          name: a.name,
        })),
        description: `Event Name: ${formattedTitle}\nDate & Time: ${newDate} at ${newTime}\n\nThis booking has been rescheduled from ${prevDate} at ${prevTime}.\n`,
      };

      const { error, value: icsFile } = createEvent(event);

      if (error || !icsFile) {
        console.log("Error generating reschedule .ics file:", error);
        continue;
      }

      const icsBuffer = Buffer.from(icsFile, "utf-8");

      // Send reschedule confirmation to attendee
      const subject = `Rescheduled: ${formattedTitle} with ${eventTypeCreator}`;

      await resend.emails.send({
        from: "bookme@crowdevelopment.io",
        to: email,
        subject: subject,
        react: RescheduleConfirmationEmail({
          attendee: name,
          eventTypeTitle: formattedTitle,
          eventTypeCreator,
          previousDate: prevDate,
          previousTime: prevTime,
          newDate,
          newTime,
        }),
        attachments: [
          {
            filename: "invite.ics",
            content: icsBuffer,
          },
        ],
      });

      console.log(`Reschedule confirmation email sent to ${email}`);
    } catch (error) {
      console.error(
        `Error sending reschedule confirmation email to ${email}:`,
        error,
      );
    }
  }

  // Send notification to host if rescheduled by attendee
  if (rescheduledBy === "ATTENDEE" && user?.email) {
    const attendee = attendees[0];
    const { formattedDate: prevDate, formattedTime: prevTime } =
      formatDateTime(previousStartTime, "UTC");
    const { formattedDate: newDate, formattedTime: newTime } = formatDateTime(
      startTime,
      "UTC",
    );

    try {
      await resend.emails.send({
        from: "bookme@crowdevelopment.io",
        to: user.email,
        subject: `Booking Rescheduled: ${formattedTitle} with ${attendee.name}`,
        react: RescheduleNotificationEmail({
          host: eventTypeCreator,
          attendeeName: attendee.name,
          attendeeEmail: attendee.email,
          eventTypeTitle: formattedTitle,
          previousDate: prevDate,
          previousTime: prevTime,
          newDate,
          newTime,
          rescheduledBy,
        }),
      });

      console.log(`Reschedule notification email sent to host ${user.email}`);
    } catch (error) {
      console.error(
        `Error sending reschedule notification email to host:`,
        error,
      );
    }
  }
}
