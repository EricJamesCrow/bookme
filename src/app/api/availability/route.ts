/** @format */

import prisma from "@/lib/prisma";
import { getCurrentUserId, notSignedIn } from "@/lib/current-user";
import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

// validators
import { AvailabilitySchema } from "@/lib/validators/availability";
import { PatchAvailabilitySchema } from "@/lib/validators/availability";

export async function POST(request: Request) {
  const currentUserId = await getCurrentUserId();
  if (currentUserId === null) return notSignedIn();

  const body: unknown = await request.json();

  const validatedBody = AvailabilitySchema.safeParse(body);

  if (!validatedBody.success) {
    let errors = {};
    validatedBody.error.issues.forEach((issue) => {
      errors = { ...errors, [issue.path[0]]: issue.message };
    });
    return NextResponse.json({ errors: errors }, { status: 422 });
  }

  const { days, startTime, endTime } = validatedBody.data;

  try {
    const availability = await prisma.availability.create({
      data: {
        userId: currentUserId,
        days,
        startTime,
        endTime,
      },
    });

    return NextResponse.json(availability, { status: 201 });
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

  const validatedBody = PatchAvailabilitySchema.safeParse(body);

  if (!validatedBody.success) {
    let errors = {};
    validatedBody.error.issues.forEach((issue) => {
      errors = { ...errors, [issue.path[0]]: issue.message };
    });
    return NextResponse.json({ errors: errors }, { status: 422 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const data = validatedBody.data;

  try {
    const availability = await prisma.availability.update({
      where: { id: Number(id), userId: currentUserId },
      data,
    });

    return NextResponse.json(availability);
  } catch (error: any) {
    if (
      error.constructor.name === Prisma.PrismaClientKnownRequestError.name &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { errors: { message: "Availability not found" } },
        { status: 404 },
      );
    }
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
    await prisma.availability.delete({
      where: { id: Number(id), userId: currentUserId },
    });

    return NextResponse.json({ message: "Availability deleted" });
  } catch (error: any) {
    if (
      error.constructor.name === Prisma.PrismaClientKnownRequestError.name &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { errors: { message: "Availability not found" } },
        { status: 404 },
      );
    }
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
  const userId = searchParams.get("userId");

  try {
    let availability;

    if (userId) {
      // Find availability by userId (get first/primary availability for user)
      availability = await prisma.availability.findFirst({
        where: { userId: currentUserId },
      });

      return NextResponse.json({ availability });
    } else if (id) {
      // Find availability by id
      availability = await prisma.availability.findUnique({
        where: { id: Number(id), userId: currentUserId },
      });

      if (!availability) {
        return NextResponse.json(
          { errors: { message: "Availability not found" } },
          { status: 404 },
        );
      }

      return NextResponse.json(availability);
    } else {
      return NextResponse.json(
        { errors: { message: "Please provide either id or userId parameter" } },
        { status: 400 },
      );
    }
  } catch (error) {
    return NextResponse.json(
      { errors: { message: "Internal Server Error." } },
      { status: 500 },
    );
  }
}
