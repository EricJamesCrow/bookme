/** @format */

import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email");

  // Prisma ignores an undefined filter and would return the first user.
  if (!email) {
    return NextResponse.json(
      { errors: { email: "Please enter an email address." } },
      { status: 400 },
    );
  }

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    select: { authProvider: true },
  });

  return NextResponse.json({ authProvider: user?.authProvider ?? null, email });
}
