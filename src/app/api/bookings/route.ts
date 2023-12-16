import prisma from "@/lib/prisma";
import { Prisma } from '@prisma/client';
import { NextResponse } from "next/server";
// maybe change this to use uuidv5 instead
import { v4 as uuidv4 } from 'uuid';

// validators and types
import { BackendBookingSchema } from "@/lib/validators/booking";
import { Availability, Unavailability } from "@prisma/client";

// credentials utils
import { updateExternalCalendars } from "@/lib/utils/credentials-utils";

// resend utils
import { sendConfirmationEmails } from "@/lib/utils/resend-utils";

// errors
import { CredentialsError } from "@/lib/errors/credentials";
import { GoogleError } from "@/lib/errors/google";
import { PrismaError, PrismaErrorPayload } from "@/lib/errors/prisma";

const doesOverlapWithUnavailability = (
    startTime: string, 
    endTime: string,
    timeZone: string, 
    unavailableTimes: Unavailability[]
    ) => {
    if (unavailableTimes.length === 0) {
        return false;
    }
    const startDateTime = new Date(startTime);
    const endDateTime = new Date(endTime);
    return unavailableTimes.some(unavailable => {
        const unavailableStart = new Date(unavailable.startTime.toLocaleString('en-US', { timeZone }));
        const unavailableEnd = new Date(unavailable.endTime.toLocaleString('en-US', { timeZone }));
        return (startDateTime >= unavailableStart && startDateTime < unavailableEnd) ||
               (endDateTime > unavailableStart && endDateTime <= unavailableEnd);
    });
};

export async function POST(request: Request) {
    const body: unknown = await request.json();
    const validatedBody = BackendBookingSchema.safeParse(body);

    if(!validatedBody.success) {
        let errors = {};
        validatedBody.error.issues.forEach((issue) => {
            errors = {...errors, [issue.path[0]]: issue.message};
        });
        return NextResponse.json({errors: errors}, { status: 422 });
    }

    const { 
        eventTypeId, 
        timeZone,
        startTime, 
        endTime, 
        message, 
        attendees
    } = validatedBody.data;

    try {
        // check if time slot is available
        const event = await prisma.eventType.findUnique({
            where: { id: eventTypeId },
            include: {
                user: {
                    select: {
                        id: true,
                        unavailability: true,
                    },
                },
                availability: true,
                },
        });
        if (!event) {
            const errorResponse: PrismaErrorPayload = {
                message: `Event with id: ${eventTypeId} not found.`,
                status: 404,
                service: 'Create Booking',
                location: '@api/booking/route.ts, POST()',
                details: `Event with id: ${eventTypeId} not found.`
            };
            throw new PrismaError(errorResponse);
        }

        const { minimumBookingNotice, duration } = event;
        const now = new Date();
        const bookingStartTime = new Date(startTime);
        const bookingEndTime = new Date(endTime);
        // check if booking is within minimum booking notice
        if (((bookingStartTime.getTime() - now.getTime()) / 60000) < minimumBookingNotice) {
            return NextResponse.json({ 
                errors: { 
                    message: `Booking must be made at least ${minimumBookingNotice} minutes in advance.` 
                }
            }, { status: 422 });
        }
        // check if booking is within duration
        if (((bookingEndTime.getTime() - bookingStartTime.getTime()) / 60000) !== duration) {
            return NextResponse.json({ 
                errors: { 
                    message: `Booking must be ${duration} minutes.` 
                }
            }, { status: 422 });
        }
        // check if time slot is available
        if (doesOverlapWithUnavailability(startTime, endTime, timeZone, event.user.unavailability)) {
            return NextResponse.json({ 
                errors: { 
                    message: `Time slot is unavailable for ${startTime} - ${endTime} ${timeZone}.` 
                }
            }, { status: 422 });
        }
        // Check if booking day is within the available days
        const { days } = event.availability as Availability;
        const bookingDayOfWeek = bookingStartTime.getUTCDay();
        if (days.includes(bookingDayOfWeek)) {
            return NextResponse.json({ 
                errors: { 
                    message: `Booking is not available on selected day.` 
                }
            }, { status: 422 });
        }
        // // Compare booking start and end times with availability start and end times
        // const bookingStartDatePart = bookingStartTime.toISOString().split('T')[0];
        // const bookingEndDatePart = bookingEndTime.toISOString().split('T')[0];
        // const availabilityStartUTC = new Date(`${bookingStartDatePart}T${availStartTime.toISOString().split('T')[1]}`);
        // const availabilityEndUTC = new Date(`${bookingEndDatePart}T${availEndTime.toISOString().split('T')[1]}`);
        // if (bookingStartTime < availabilityStartUTC || bookingEndTime > availabilityEndUTC) {
        //     return NextResponse.json({ 
        //         errors: { 
        //             message: `Booking time must be within available hours.` 
        //         }
        //     }, { status: 422 });
        // }

        // create unique webhook id
        const bookingUuid = uuidv4();
        // Create the booking along with attendees
        const booking = await prisma.booking.create({
            data: {
                uuid: bookingUuid,
                name: attendees[0].name,
                email: attendees[0].email,
                eventTypeId: eventTypeId,
                startTime: startTime,
                endTime: endTime,
                message: message,
                attendees: {
                    create: attendees.map(attendee => ({
                        name: attendee.name,
                        email: attendee.email,
                        timeZone: timeZone,
                    })),
                },
            },
            include: {
                attendees: true, 
                eventType: {
                    select: {
                        title: true,
                        user: {
                            select: {
                                name: true,
                            },
                        },
                    }
                },
            },
        });
        if(!booking) {
            const errorResponse: PrismaErrorPayload = {
                // type: PrismaError, maybe make a CustomError class that extends Error
                message: 'Error creating booking.',
                status: 500,
                service: 'Create Booking',
                location: '@api/booking/route.ts, POST()',
                details: 'Booking is null.',
            }
            throw new PrismaError(errorResponse);
        }

        // update external calendars
        await updateExternalCalendars(booking, timeZone, event.user.id);

        // send confirmation emails
        await sendConfirmationEmails(booking).catch(error => {
            // may need to add better error handling for this
            console.error('Failed to send confirmation emails:', error);
        });

        return NextResponse.json({ booking: booking }, { status: 201 });
    } catch (error) {
        if(error instanceof GoogleError || error instanceof PrismaError || error instanceof CredentialsError) {
            return NextResponse.json({ errors: 
                { 
                    message: error.message,
                    service: error.service,
                    location: error.location,
                    details: error.details
                }}, { status: error.status });
        }
        return NextResponse.json({ 
            errors: { 
                message: 'Unknown Internal Server Error.' 
            }
        }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id'); 

    try {
        await prisma.booking.delete({
            where: { id: Number(id) },
        });

        // TODO: delete from external calendars

        return NextResponse.json({ message: 'Booking deleted' });
    } catch (error: any) {
        if (error.constructor.name === Prisma.PrismaClientKnownRequestError.name && error.code === 'P2025') {
            return NextResponse.json({ errors: { message: 'Booking not found' }}, { status: 404 });
        }
        return NextResponse.json({ errors: { message: 'Internal Server Error.' }}, { status: 500 });
    }
}

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id'); 

    try {
        const booking = await prisma.booking.findUnique({
            where: { id: Number(id) },
        });

        if (!booking) {
            return NextResponse.json({ errors: { message: 'Booking not found' }}, { status: 404 });
        }

        return NextResponse.json(booking);
    } catch (error) {
        return NextResponse.json({ errors: { message: 'Internal Server Error.' }}, { status: 500 });
    }
}