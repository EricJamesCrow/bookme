/** @format */

import { NextResponse } from "next/server";
import { getCurrentUserId, notSignedIn } from "@/lib/current-user";

// utils
import { renewWebhook } from "@/lib/utils/google-calendar-utils";

// errors
import { GoogleError } from "@/lib/errors/google";

// this is for the initial full sync
export async function POST() {
  const userId = await getCurrentUserId();
  if (userId === null) return notSignedIn();

  try {
    await renewWebhook(userId);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    if (error instanceof GoogleError) {
      // The details can hold the access token of the host. Keep them here.
      console.error(error.message, error.location);
      return NextResponse.json(
        {
          errors: {
            message: error.message,
            service: error.service,
          },
        },
        { status: error.status },
      );
    }
    return NextResponse.json(
      {
        errors: {
          general: "Unknown Internal Server Error.",
        },
      },
      { status: 500 },
    );
  }
}
