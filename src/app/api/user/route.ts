/** @format */

import prisma from "@/lib/prisma";
import * as bcrypt from "bcrypt";
import { NextResponse } from "next/server";

// validators
import { SignupSchema } from "@/lib/validators/auth";

export async function POST(request: Request) {
  const body: unknown = await request.json();

  const validatedBody = SignupSchema.safeParse(body);

  if (!validatedBody.success) {
    let errors = {};
    validatedBody.error.issues.forEach((issue) => {
      errors = { ...errors, [issue.path[0]]: issue.message };
    });
    return NextResponse.json({ errors: errors }, { status: 422 });
  }

  const { email, password, name } = validatedBody.data;

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          errors: {
            message: "An account with this email already exists.",
          },
        },
        { status: 409 },
      );
    }

    // Generate unique username from email
    const baseUsername = email.split("@")[0].toLowerCase().replace(/[^a-z0-9]/g, "");
    let username = baseUsername;
    let suffix = 1;

    // Keep trying with numeric suffixes until we find a unique username
    while (true) {
      const existingUsername = await prisma.user.findUnique({
        where: { username },
      });

      if (!existingUsername) {
        break; // Username is unique
      }

      username = `${baseUsername}${suffix}`;
      suffix++;

      // Safety check to prevent infinite loop
      if (suffix > 9999) {
        return NextResponse.json(
          {
            errors: {
              message: "Unable to generate unique username. Please contact support.",
            },
          },
          { status: 500 },
        );
      }
    }

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        password: await bcrypt.hash(password, 10),
        name: name,
        username,
        authProvider: "CREDENTIALS",
      },
    });

    const userId = user.id;
    const days = [0, 6];
    const startTime = "1970-01-01T17:00:00.000Z";
    const endTime = "1970-01-01T07:30:00.000Z";

    await prisma.availability.create({
      data: {
        userId,
        days,
        startTime,
        endTime,
      },
    });

    const { password: _, ...userWithoutPass } = user;
    return NextResponse.json(userWithoutPass, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        errors: {
          message: "Unknown Internal Server Error.",
        },
      },
      { status: 500 },
    );
  }
}

export async function GET() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      username: true,
    },
  });

  return new Response(JSON.stringify(users));
}
