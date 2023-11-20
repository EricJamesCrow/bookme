// emails
import { Resend } from 'resend';
import { ConfirmationEmail } from '@/components/email/confirmation-email';

// types
import { Attendee, Booking, EventType, User } from "@prisma/client";

function formatDateTime(date: Date, timeZone: string): { formattedDate: string; formattedTime: string } {
    const optionsDate: Intl.DateTimeFormatOptions = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    const optionsTime: Intl.DateTimeFormatOptions = { 
        hour: 'numeric', 
        minute: 'numeric', 
        hour12: true, 
        timeZoneName: 'short',
        timeZone: timeZone
    };

    const dateTimezone: Date = new Date(date.toLocaleString('en-US', { timeZone: timeZone }));

    const formattedDate: string = new Intl.DateTimeFormat('en-US', optionsDate).format(dateTimezone);
    const formattedTime: string = new Intl.DateTimeFormat('en-US', optionsTime).format(dateTimezone);

    return { formattedDate, formattedTime };
}

function formatTitle(title: string): string {
    return title.replace(/-/g, ' ');
}

export async function sendConfirmationEmails( booking: Booking & { 
    attendees: Attendee[],
    eventType: EventType & {
        user: User
        },
    
}, ) {
    const { attendees, eventType, startTime} = booking;
    const resend = new Resend(process.env.RESEND_API_KEY);
    for(const attendee of attendees) {
        const { title, user } = eventType;
        const { name, email, timeZone } = attendee;
        const { formattedDate, formattedTime } = formatDateTime(startTime, timeZone)
        const formattedTitle = formatTitle(title);
        const eventTypeCreator = user.name as string;
        const subject = `Confirmed: ${formattedTitle} with ${eventTypeCreator} on ${formattedDate}`
        await resend.emails.send({
            from: 'bookme@crowdevelopment.io',
            to: email,
            subject: subject,
            react: ConfirmationEmail({ 
                attendee: name, 
                eventTypeTitle: formattedTitle,
                eventTypeCreator: eventTypeCreator,
                date: formattedDate,
                time: formattedTime,
            })
        });
    }
}