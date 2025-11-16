/** @format */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import prisma from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { UpdateWebhookSchema } from "@/lib/validators/webhook";

/**
 * GET /api/webhook-triggers/[id]
 *
 * Get a single webhook trigger
 */
export async function GET(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { errors: { message: "Unauthorized" } },
        { status: 401 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json(
        { errors: { message: "User not found" } },
        { status: 404 },
      );
    }

    const webhook = await prisma.webhookTrigger.findFirst({
      where: {
        id: parseInt(params.id),
        userId: user.id,
      },
    });

    if (!webhook) {
      return NextResponse.json(
        { errors: { message: "Webhook not found" } },
        { status: 404 },
      );
    }

    return NextResponse.json({ webhook });
  } catch (error) {
    console.error("Error fetching webhook:", error);
    return NextResponse.json(
      { errors: { message: "Internal Server Error" } },
      { status: 500 },
    );
  }
}

/**
 * PATCH /api/webhook-triggers/[id]
 *
 * Update a webhook trigger
 */
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { errors: { message: "Unauthorized" } },
        { status: 401 },
      );
    }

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
        id: parseInt(params.id),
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
      where: { id: parseInt(params.id) },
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
 * DELETE /api/webhook-triggers/[id]
 *
 * Delete a webhook trigger
 */
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { errors: { message: "Unauthorized" } },
        { status: 401 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json(
        { errors: { message: "User not found" } },
        { status: 404 },
      );
    }

    // Check webhook belongs to user
    const existingWebhook = await prisma.webhookTrigger.findFirst({
      where: {
        id: parseInt(params.id),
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
      where: { id: parseInt(params.id) },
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
