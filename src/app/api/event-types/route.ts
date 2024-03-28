import prisma from "@/lib/prisma";
import { Prisma } from '@prisma/client';
import { NextResponse } from "next/server";

// validators 
import { EventTypesSchema } from "@/lib/validators/event-types";

export async function POST(request: Request) {
  const body: unknown = await request.json();

  const validatedBody = EventTypesSchema.safeParse(body);

  if (!validatedBody.success) {
    let errors = {};
    validatedBody.error.issues.forEach((issue) => {
      errors = { ...errors, [issue.path[0]]: issue.message };
    });
    return NextResponse.json({ errors: errors }, { status: 422 });
  }

  const {
    title,
    slug,
    color,
    locations,
    duration,
    description,
    hidden,
    timeZone,
    availabilityId,
    periodStartDate,
    periodEndDate,
    minimumBookingNotice,
    beforeEventBuffer,
    afterEventBuffer,
    disableGuests,
    schedulingType,
    customInputs,
    userId
  } = validatedBody.data;

  try {
    const eventType = await prisma.eventType.create({
      data: {
        title,
        slug,
        color,
        ...(locations && {
          locations: {
            create: locations.map(location => ({
              type: location.type,
              details: location.details,
            })),
          }
        })
        ,
        duration,
        description,
        hidden,
        timeZone,
        availabilityId,
        periodStartDate,
        periodEndDate,
        minimumBookingNotice,
        beforeEventBuffer,
        afterEventBuffer,
        disableGuests,
        schedulingType,
        userId,
      }
    })

    return NextResponse.json(eventType, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ errors: { message: 'Internal Server Error.' } }, { status: 500 });
  }

}

export async function PATCH(request: Request) {
  const body: unknown = await request.json();

  const validatedBody = EventTypesSchema.safeParse(body);

  if (!validatedBody.success) {
    let errors = {};
    validatedBody.error.issues.forEach((issue) => {
      errors = { ...errors, [issue.path[0]]: issue.message };
    });
    return NextResponse.json({ errors: errors }, { status: 422 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const {
    title,
    slug,
    color,
    locations,
    duration,
    description,
    hidden,
    timeZone,
    availabilityId,
    periodStartDate,
    periodEndDate,
    minimumBookingNotice,
    beforeEventBuffer,
    afterEventBuffer,
    disableGuests,
    schedulingType,
    customInputs,
    userId,
    period_type,
    maximumBookingNotice,
    daily_events_limit,
    spot_step,
    lock_timezone
  } = validatedBody.data;

  try {
    // await prisma.location.deleteMany({
    //   where: {
    //     eventTypeId: 46
    //   }
    // })
    const eventType = await prisma.eventType.update({
      where: { id: Number(id) },
      data: {
        ...(title && { title }),
        ...(slug && { slug }),
        ...(color && { color }),
        // ...(locations && {
        //   locations: {
        //     create: locations.map(location => ({
        //       type: location.type,
        //       details: location.details,
        //     })),
        //   }
        // }),
        ...(duration && { duration }),
        ...(description && { description }),
        ...(hidden && { hidden }),
        ...(timeZone && { timeZone }),
        ...(availabilityId && { availabilityId }),
        ...(periodStartDate && { periodStartDate }),
        ...(periodEndDate && { periodEndDate }),
        ...(minimumBookingNotice && { minimumBookingNotice }),
        ...(Number(beforeEventBuffer) >= 0 && { beforeEventBuffer }),
        ...(Number(afterEventBuffer) >= 0 && { afterEventBuffer }),
        ...(disableGuests && { disableGuests }),
        ...(schedulingType && { schedulingType }),
        ...(userId && { userId }),
        ...(period_type && { period_type }),
        ...(daily_events_limit && { daily_events_limit }),
        ...(spot_step && { spot_step }),
        ...(maximumBookingNotice && { maximumBookingNotice }),
        ...(lock_timezone && { lock_timezone }),
      },
    });

    const newEventType = await prisma.eventType.findUnique({
      where: { id: Number(id) }, include: {
        availability: true,
        locations: true,
        customInputs: true,
        user: true,
      }
    });
    return NextResponse.json(newEventType);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ errors: { message: 'Internal Server Error.' } }, { status: 500 });
  }

}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  try {
    const eventType = await prisma.eventType.findUnique({
      where: { id: Number(id) },
    });

    if (!eventType) {
      return NextResponse.json({ errors: { message: 'Event Type not found' } }, { status: 404 });
    }
    // console.log(eventType)
    return NextResponse.json(eventType);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ errors: { message: 'Internal Server Error.' } }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  try {
    await prisma.eventType.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ message: 'Event Type deleted' });
  } catch (error: any) {
    if (error.constructor.name === Prisma.PrismaClientKnownRequestError.name && error.code === 'P2025') {
      return NextResponse.json({ errors: { message: 'Event Type not found' } }, { status: 404 });
    }
    console.error(error);
    return NextResponse.json({ errors: { message: 'Internal Server Error.' } }, { status: 500 });
  }
}