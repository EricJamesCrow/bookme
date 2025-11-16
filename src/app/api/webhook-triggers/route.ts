/** @format */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import crypto from "crypto";
import prisma from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import {
  CreateWebhookSchema,
  UpdateWebhookSchema,
} from "@/lib/validators/webhook";

/**
 * GET /api/webhook-triggers
 *
 * Get all webhook triggers for the authenticated user
 */
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { errors: { message: "Unauthorized" } },
        { status: 401 },
      );
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json(
        { errors: { message: "User not found" } },
        { status: 404 },
      );
    }

    // Get all webhooks for this user
    const webhooks = await prisma.webhookTrigger.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ webhooks });
  } catch (error) {
    console.error("Error fetching webhooks:", error);
    return NextResponse.json(
      { errors: { message: "Internal Server Error" } },
      { status: 500 },
    );
  }
}

/**
 * POST /api/webhook-triggers
 *
 * Create a new webhook trigger
 */
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { errors: { message: "Unauthorized" } },
        { status: 401 },
      );
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json(
        { errors: { message: "User not found" } },
        { status: 404 },
      );
    }

    const body = await request.json();
    const validatedBody = CreateWebhookSchema.safeParse(body);

    if (!validatedBody.success) {
      let errors = {};
      validatedBody.error.issues.forEach((issue) => {
        errors = { ...errors, [issue.path[0]]: issue.message };
      });
      return NextResponse.json({ errors }, { status: 422 });
    }

    const { subscriberUrl, eventType, eventTypeId, active } = validatedBody.data;

    // Validate eventTypeId belongs to user if provided
    if (eventTypeId) {
      const eventTypeExists = await prisma.eventType.findFirst({
        where: {
          id: eventTypeId,
          userId: user.id,
        },
      });

      if (!eventTypeExists) {
        return NextResponse.json(
          {
            errors: {
              eventTypeId: "Event type not found or does not belong to you",
            },
          },
          { status: 404 },
        );
      }
    }

    // Generate a random secret for signing webhooks
    const secret = crypto.randomBytes(32).toString("base64");

    // Create webhook trigger
    const webhook = await prisma.webhookTrigger.create({
      data: {
        userId: user.id,
        subscriberUrl,
        eventType,
        eventTypeId: eventTypeId || null,
        active,
        secret,
      },
    });

    return NextResponse.json({ webhook }, { status: 201 });
  } catch (error) {
    console.error("Error creating webhook:", error);
    return NextResponse.json(
      { errors: { message: "Internal Server Error" } },
      { status: 500 },
    );
  }
}

/**
 * PATCH /api/webhook-triggers?id=123
 *
 * Update a webhook trigger
 */
export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { errors: { message: "Unauthorized" } },
        { status: 401 },
      );
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json(
        { errors: { message: "User not found" } },
        { status: 404 },
      );
    }

    const { searchParams } = new URL(request.url);
    const webhookId = searchParams.get("id");

    if (!webhookId) {
      return NextResponse.json(
        { errors: { message: "Webhook ID is required" } },
        { status: 400 },
      );
    }

    const body = await request.json();
    const validatedBody = UpdateWebhookSchema.safeParse(body);

    if (!validatedBody.success) {
      let errors = {};
      validatedBody.error.issues.forEach((issue) => {
        errors = { ...errors, [issue.path[0]]: issue.message };
      });
      return NextResponse.json({ errors }, { status: 422 });
    }

    // Check webhook belongs to user
    const existingWebhook = await prisma.webhookTrigger.findFirst({
      where: {
        id: parseInt(webhookId),
        userId: user.id,
      },
    });

    if (!existingWebhook) {
      return NextResponse.json(
        { errors: { message: "Webhook not found" } },
        { status: 404 },
      );
    }

    // Update webhook
    const webhook = await prisma.webhookTrigger.update({
      where: { id: parseInt(webhookId) },
      data: validatedBody.data,
    });

    return NextResponse.json({ webhook });
  } catch (error) {
    console.error("Error updating webhook:", error);
    return NextResponse.json(
      { errors: { message: "Internal Server Error" } },
      { status: 500 },
    );
  }
}

/**
 * DELETE /api/webhook-triggers?id=123
 *
 * Delete a webhook trigger
 */
export async function DELETE(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { errors: { message: "Unauthorized" } },
        { status: 401 },
      );
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json(
        { errors: { message: "User not found" } },
        { status: 404 },
      );
    }

    const { searchParams } = new URL(request.url);
    const webhookId = searchParams.get("id");

    if (!webhookId) {
      return NextResponse.json(
        { errors: { message: "Webhook ID is required" } },
        { status: 400 },
      );
    }

    // Check webhook belongs to user
    const existingWebhook = await prisma.webhookTrigger.findFirst({
      where: {
        id: parseInt(webhookId),
        userId: user.id,
      },
    });

    if (!existingWebhook) {
      return NextResponse.json(
        { errors: { message: "Webhook not found" } },
        { status: 404 },
      );
    }

    // Delete webhook
    await prisma.webhookTrigger.delete({
      where: { id: parseInt(webhookId) },
    });

    return NextResponse.json({
      message: "Webhook deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting webhook:", error);
    return NextResponse.json(
      { errors: { message: "Internal Server Error" } },
      { status: 500 },
    );
  }
}
