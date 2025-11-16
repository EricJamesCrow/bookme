/** @format */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import prisma from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { WebhookManager } from "@/lib/webhooks/webhook-manager";
import { TestWebhookSchema } from "@/lib/validators/webhook";
import { WebhookEventType } from "@/lib/types/webhook";

/**
 * POST /api/webhook-triggers/[id]/test
 *
 * Send a test webhook
 */
export async function POST(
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

    // Parse optional event type override
    const body = await request.json().catch(() => ({}));
    const validatedBody = TestWebhookSchema.safeParse(body);

    if (!validatedBody.success) {
      return NextResponse.json(
        { errors: { message: "Invalid request body" } },
        { status: 422 },
      );
    }

    const eventType = validatedBody.data.eventType as WebhookEventType | undefined;

    // Send test webhook
    const webhookManager = WebhookManager.getInstance();
    await webhookManager.sendTestWebhook(webhook.id, eventType);

    return NextResponse.json({
      message: "Test webhook queued successfully",
      webhook: {
        id: webhook.id,
        subscriberUrl: webhook.subscriberUrl,
        eventType: eventType || webhook.eventType,
      },
    });
  } catch (error) {
    console.error("Error sending test webhook:", error);
    return NextResponse.json(
      { errors: { message: "Internal Server Error" } },
      { status: 500 },
    );
  }
}
