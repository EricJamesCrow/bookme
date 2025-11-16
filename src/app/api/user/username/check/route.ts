/** @format */

import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

// Slugify username: lowercase, remove special chars, replace spaces with hyphens
function slugifyUsername(username: string): string {
  return username
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "") // Remove special characters except hyphens and spaces
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .replace(/-+/g, "-") // Replace multiple hyphens with single hyphen
    .replace(/^-+|-+$/g, ""); // Remove leading/trailing hyphens
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const username = searchParams.get("username");

  if (!username || username.length < 3) {
    return NextResponse.json(
      {
        available: false,
        message: "Username must be at least 3 characters long",
      },
      { status: 400 }
    );
  }

  const slugified = slugifyUsername(username);

  if (slugified !== username) {
    return NextResponse.json(
      {
        available: false,
        suggested: slugified,
        message: "Username contains invalid characters. Try the suggested username.",
      },
      { status: 400 }
    );
  }

  try {
    const existingUser = await prisma.user.findUnique({
      where: { username: slugified },
    });

    if (existingUser) {
      return NextResponse.json({
        available: false,
        message: "Username is already taken",
      });
    }

    return NextResponse.json({
      available: true,
      message: "Username is available",
    });
  } catch (error) {
    console.error("Error checking username:", error);
    return NextResponse.json(
      {
        available: false,
        message: "Error checking username availability",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { username } = body;

    if (!username || username.length < 3) {
      return NextResponse.json(
        {
          available: false,
          message: "Username must be at least 3 characters long",
        },
        { status: 400 }
      );
    }

    const slugified = slugifyUsername(username);

    const existingUser = await prisma.user.findUnique({
      where: { username: slugified },
    });

    if (existingUser) {
      return NextResponse.json({
        available: false,
        message: "Username is already taken",
      });
    }

    return NextResponse.json({
      available: true,
      message: "Username is available",
      username: slugified,
    });
  } catch (error) {
    console.error("Error checking username:", error);
    return NextResponse.json(
      {
        available: false,
        message: "Error checking username availability",
      },
      { status: 500 }
    );
  }
}
