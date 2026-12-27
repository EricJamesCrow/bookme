/** @format */

import prisma from "@/lib/prisma";
import { getCurrentUserId, notSignedIn } from "@/lib/current-user";
import { ownsAvailability } from "@/lib/owns-availability";
import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

// validators
import { EventTypesSchema } from "@/lib/validators/event-types";

export async function POST(request: Request) {
  const currentUserId = await getCurrentUserId();
  if (currentUserId === null) return notSignedIn();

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
  } = validatedBody.data;

  try {
    if (!(await ownsAvailability(currentUserId, availabilityId))) {
      return NextResponse.json(
        { errors: { availabilityId: "Availability not found" } },
        { status: 404 },
      );
    }

    const eventType = await prisma.eventType.create({
      data: {
        title,
        slug,
        color,
        ...(locations && {
          locations: {
            create: locations.map((location) => ({
              type: location.type,
              details: location.details,
            })),
          },
        }),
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
        userId: currentUserId,
      },
    });

    return NextResponse.json(eventType, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { errors: { message: "Internal Server Error." } },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  const currentUserId = await getCurrentUserId();
  if (currentUserId === null) return notSignedIn();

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
  const id = searchParams.get("id");
  const { locations, userId: _, ...props } = validatedBody.data;

  try {
    if (!(await ownsAvailability(currentUserId, props.availabilityId))) {
      return NextResponse.json(
        { errors: { availabilityId: "Availability not found" } },
        { status: 404 },
      );
    }

    // await prisma.location.deleteMany({
    //   where: {
    //     eventTypeId: 46
    //   }
    // })
    await prisma.eventType.update({
      where: { id: Number(id), userId: currentUserId },
      // @ts-ignore
      data: {
        ...props,
        // ...(locations && {
        //   locations: {
        //     create: locations.map(location => ({
        //       type: location.type,
        //       details: location.details,
        //     })),
        //   }
        // }),
      },
    });

    const newEventType = await prisma.eventType.findUnique({
      where: { id: Number(id), userId: currentUserId },
      include: {
        availability: true,
        locations: true,
        customInputs: true,
        user: {
          select: { id: true, name: true, email: true, username: true },
        },
      },
    });
    return NextResponse.json(newEventType);
  } catch (error: any) {
    if (error.code === "P2025") {
      return NextResponse.json(
        { errors: { message: "Event Type not found" } },
        { status: 404 },
      );
    }
    console.error(error);
    return NextResponse.json(
      { errors: { message: "Internal Server Error." } },
      { status: 500 },
    );
  }
}

export async function GET(request: Request) {
  const currentUserId = await getCurrentUserId();
  if (currentUserId === null) return notSignedIn();

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  try {
    const eventType = await prisma.eventType.findUnique({
      where: { id: Number(id), userId: currentUserId },
      include: {
        availability: true,
        locations: true,
        customInputs: true,
        user: {
          select: { id: true, name: true, email: true, username: true },
        },
      },
    });

    if (!eventType) {
      return NextResponse.json(
        { errors: { message: "Event Type not found" } },
        { status: 404 },
      );
    }
    // console.log(eventType)
    return NextResponse.json(eventType);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { errors: { message: "Internal Server Error." } },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  const currentUserId = await getCurrentUserId();
  if (currentUserId === null) return notSignedIn();

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  try {
    await prisma.eventType.delete({
      where: { id: Number(id), userId: currentUserId },
    });

    return NextResponse.json({ message: "Event Type deleted" });
  } catch (error: any) {
    if (
      error.constructor.name === Prisma.PrismaClientKnownRequestError.name &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { errors: { message: "Event Type not found" } },
        { status: 404 },
      );
    }
    console.error(error);
    return NextResponse.json(
      { errors: { message: "Internal Server Error." } },
      { status: 500 },
    );
  }
}
