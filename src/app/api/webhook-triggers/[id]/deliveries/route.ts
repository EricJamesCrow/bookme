/** @format */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import prisma from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { WebhookManager } from "@/lib/webhooks/webhook-manager";
import { WebhookDeliveryQuerySchema } from "@/lib/validators/webhook";

/**
 * GET /api/webhook-triggers/[id]/deliveries
 *
 * Get delivery attempts for a webhook trigger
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

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const queryParams = {
      limit: searchParams.get("limit") || undefined,
      offset: searchParams.get("offset") || undefined,
      status: searchParams.get("status") || undefined,
    };

    const validatedQuery = WebhookDeliveryQuerySchema.safeParse(queryParams);

    if (!validatedQuery.success) {
      return NextResponse.json(
        { errors: { message: "Invalid query parameters" } },
        { status: 422 },
      );
    }

    const { limit, offset, status } = validatedQuery.data;

    // Get delivery history from queue
    const webhookManager = WebhookManager.getInstance();
    const queue = webhookManager.getQueue();
    let deliveries = queue.getDeliveryHistory(webhook.id, limit, offset);

    // Filter by status if provided
    if (status) {
      deliveries = deliveries.filter((d) => d.status === status);
    }

    // Get stats
    const stats = queue.getStats();

    return NextResponse.json({
      deliveries,
      pagination: {
        limit,
        offset,
        total: deliveries.length,
      },
      stats: {
        totalDeliveries: stats.totalDeliveries,
      },
    });
  } catch (error) {
    console.error("Error fetching webhook deliveries:", error);
    return NextResponse.json(
      { errors: { message: "Internal Server Error" } },
      { status: 500 },
    );
  }
}
