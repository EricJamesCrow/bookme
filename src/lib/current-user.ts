/** @format */

import { getServerSession } from "next-auth/next";
import { NextResponse } from "next/server";

import { authConfig } from "@/lib/auth";

// The signed-in user's id, or null. API routes must use this instead of a user
// id sent by the browser.
export async function getCurrentUserId(): Promise<number | null> {
  const session = await getServerSession(authConfig);
  const id = session?.user?.id;
  return typeof id === "number" ? id : null;
}

export const notSignedIn = () =>
  NextResponse.json(
    { errors: { message: "Please sign in." } },
    { status: 401 },
  );
