import { createEvent } from 'ics';

// emails
import { Resend } from 'resend';
import { ConfirmationEmail } from '@/components/email/confirmation-email';

// types
import { Attendee, Booking } from "@prisma/client";

type EventType = {
    title: string;
    user: {
        name: string | null;
      };
}

export function formatDateTime(date: Date, timeZone: string): { formattedDate: string; formattedTime: string } {
    const optionsDate: Intl.DateTimeFormatOptions = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        timeZone // Apply timezone to date
    };
    const optionsTime: Intl.DateTimeFormatOptions = { 
        hour: 'numeric', 
        minute: 'numeric', 
        hour12: true, 
        timeZoneName: 'short',
        timeZone // Apply timezone to time
    };

    // The date object is formatted directly without conversion to a local string
    const formattedDate: string = new Intl.DateTimeFormat('en-US', optionsDate).format(date);
    const formattedTime: string = new Intl.DateTimeFormat('en-US', optionsTime).format(date);

    return { formattedDate, formattedTime };
}

export function formatTitle(title: string): string {
    return title.replace(/-/g, ' ');
}

function formatICSDate(date: Date): [number, number, number, number, number] {
    return [
        date.getUTCFullYear(),
        date.getUTCMonth() + 1, // months are 0-indexed
        date.getUTCDate(),
        date.getUTCHours(),
        date.getUTCMinutes()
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
    endTime: Date
) {
    const resend = new Resend(process.env.RESEND_API_KEY);
    // Generate ICS file content
    const event = {
        start: formatICSDate(startTime),
        end: formatICSDate(endTime),
        title: `${eventTypeTitle} with ${eventTypeCreator}`,
        method: 'REQUEST',
        organizer: { name: eventTypeCreator, email: 'no-reply@crowdevelopment.io' },
        attendees: attendees.map(attendee => ({
            email: attendee.email,
            name: attendee.name,
        })),
        description: `Event Name: ${eventTypeTitle}\nDate & Time: ${formattedDate} at ${formattedTime}\n\nNeed to make changes to this event?\nCancel: [Cancellation URL]\nReschedule: [Rescheduling URL]\n`,
    };

    const { error, value: icsFile } = createEvent(event);

    if (error || !icsFile) {
        console.log('Error generating .ics file:', error);
        return;
    }

    const icsBuffer = Buffer.from(icsFile, 'utf-8');

    const subject = `Confirmed: ${eventTypeTitle} with ${eventTypeCreator} on ${formattedDate}`

    await resend.emails.send({
        from: 'bookme@crowdevelopment.io',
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
                filename: 'invite.ics',
                content: icsBuffer,
            },
        ]
    });
}

export async function sendConfirmationEmails( 
    booking: Booking & { 
        attendees: Attendee[],
        eventType: EventType,
}, ) {
    const { attendees, eventType, startTime, endTime} = booking;

    for(const attendee of attendees) {
        const { title, user } = eventType;
        const { name, email, timeZone } = attendee;
        const { formattedDate, formattedTime } = formatDateTime(startTime, timeZone)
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
                endTime
            );
        } catch (error) {
            console.error('Error sending confirmation email:', error);
        }
    }
}