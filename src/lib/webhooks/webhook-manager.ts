/** @format */

import crypto from "crypto";
import {
  WebhookEventType,
  WebhookPayload,
  BookingWebhookData,
} from "@/lib/types/webhook";
import { WebhookQueue } from "./webhook-queue";
import prisma from "@/lib/prisma";

/**
 * WebhookManager
 *
 * Manages webhook triggers and deliveries.
 * Handles payload generation, signature creation, and queueing deliveries.
 */
export class WebhookManager {
  private static instance: WebhookManager;
  private queue: WebhookQueue;

  private constructor() {
    this.queue = WebhookQueue.getInstance();
  }

  /**
   * Get singleton instance of WebhookManager
   */
  public static getInstance(): WebhookManager {
    if (!WebhookManager.instance) {
      WebhookManager.instance = new WebhookManager();
    }
    return WebhookManager.instance;
  }

  /**
   * Generate HMAC-SHA256 signature for webhook payload
   *
   * @param payload - The webhook payload to sign
   * @param secret - The webhook secret key
   * @returns Base64-encoded signature
   */
  public generateSignature(payload: WebhookPayload, secret: string): string {
    const payloadString = JSON.stringify(payload);
    const hmac = crypto.createHmac("sha256", secret);
    hmac.update(payloadString);
    return hmac.digest("base64");
  }

  /**
   * Verify webhook signature
   *
   * @param payload - The webhook payload
   * @param signature - The signature to verify
   * @param secret - The webhook secret key
   * @returns True if signature is valid
   */
  public verifySignature(
    payload: WebhookPayload,
    signature: string,
    secret: string,
  ): boolean {
    const expectedSignature = this.generateSignature(payload, secret);
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature),
    );
  }

  /**
   * Trigger webhooks for a specific event
   *
   * @param eventType - The type of event
   * @param data - The event data
   * @param options - Additional options (userId, teamId, eventTypeId)
   */
  public async triggerWebhooks<T = any>(
    eventType: WebhookEventType,
    data: T,
    options?: {
      userId?: number;
      teamId?: number;
      eventTypeId?: number;
    },
  ): Promise<void> {
    try {
      // Build where clause to find matching webhooks
      const whereClause: any = {
        eventType: eventType,
        active: true,
        // Both conditions must hold, or a webhook of one user would receive
        // the bookings of every other user.
        AND: [
          {
            OR: [
              { userId: null }, // Global webhooks
              ...(options?.userId !== undefined
                ? [{ userId: options.userId }]
                : []),
            ],
          },
          {
            OR: [
              { eventTypeId: null }, // Webhooks for all event types
              ...(options?.eventTypeId !== undefined
                ? [{ eventTypeId: options.eventTypeId }]
                : []),
            ],
          },
        ],
      };

      if (options?.teamId !== undefined) {
        whereClause.teamId = options.teamId;
      }

      // Find all matching webhook triggers
      const webhookTriggers = await prisma.webhookTrigger.findMany({
        where: whereClause,
      });

      if (webhookTriggers.length === 0) {
        console.log(`No active webhooks found for event: ${eventType}`);
        return;
      }

      // Create webhook payload
      const payload: WebhookPayload<T> = {
        event: eventType,
        createdAt: new Date().toISOString(),
        data,
      };

      // Queue delivery for each webhook trigger
      for (const trigger of webhookTriggers) {
        await this.queue.enqueue({
          webhookTriggerId: trigger.id,
          subscriberUrl: trigger.subscriberUrl,
          secret: trigger.secret,
          payload,
          attempt: 0,
          maxAttempts: 5, // Will be read from retry config
        });
      }

      console.log(
        `Queued ${webhookTriggers.length} webhook(s) for event: ${eventType}`,
      );
    } catch (error) {
      console.error(`Failed to trigger webhooks for ${eventType}:`, error);
      throw error;
    }
  }

  /**
   * Trigger BOOKING_CREATED webhook
   */
  public async triggerBookingCreated(
    bookingData: BookingWebhookData,
  ): Promise<void> {
    await this.triggerWebhooks(WebhookEventType.BOOKING_CREATED, bookingData, {
      userId: bookingData.userId ?? undefined,
      eventTypeId: bookingData.eventTypeId,
    });
  }

  /**
   * Trigger BOOKING_CANCELLED webhook
   */
  public async triggerBookingCancelled(
    bookingData: BookingWebhookData,
  ): Promise<void> {
    await this.triggerWebhooks(
      WebhookEventType.BOOKING_CANCELLED,
      bookingData,
      {
        userId: bookingData.userId ?? undefined,
        eventTypeId: bookingData.eventTypeId,
      },
    );
  }

  /**
   * Trigger BOOKING_RESCHEDULED webhook
   */
  public async triggerBookingRescheduled(
    bookingData: BookingWebhookData,
  ): Promise<void> {
    await this.triggerWebhooks(
      WebhookEventType.BOOKING_RESCHEDULED,
      bookingData,
      {
        userId: bookingData.userId ?? undefined,
        eventTypeId: bookingData.eventTypeId,
      },
    );
  }

  /**
   * Trigger BOOKING_CONFIRMED webhook
   */
  public async triggerBookingConfirmed(
    bookingData: BookingWebhookData,
  ): Promise<void> {
    await this.triggerWebhooks(
      WebhookEventType.BOOKING_CONFIRMED,
      bookingData,
      {
        userId: bookingData.userId ?? undefined,
        eventTypeId: bookingData.eventTypeId,
      },
    );
  }

  /**
   * Trigger BOOKING_REJECTED webhook
   */
  public async triggerBookingRejected(
    bookingData: BookingWebhookData,
  ): Promise<void> {
    await this.triggerWebhooks(WebhookEventType.BOOKING_REJECTED, bookingData, {
      userId: bookingData.userId ?? undefined,
      eventTypeId: bookingData.eventTypeId,
    });
  }

  /**
   * Send a test webhook
   *
   * @param webhookTriggerId - The webhook trigger ID
   * @param eventType - Optional custom event type for testing
   */
  public async sendTestWebhook(
    webhookTriggerId: number,
    eventType?: WebhookEventType,
  ): Promise<void> {
    const trigger = await prisma.webhookTrigger.findUnique({
      where: { id: webhookTriggerId },
    });

    if (!trigger) {
      throw new Error(`Webhook trigger ${webhookTriggerId} not found`);
    }

    const testEventType = eventType || (trigger.eventType as WebhookEventType);

    // Create test payload based on event type
    let testData: any;

    switch (testEventType) {
      case WebhookEventType.BOOKING_CREATED:
      case WebhookEventType.BOOKING_CANCELLED:
      case WebhookEventType.BOOKING_RESCHEDULED:
        testData = {
          id: 999,
          uuid: "test-uuid-" + Date.now(),
          eventTypeId: trigger.eventTypeId || 1,
          userId: trigger.userId,
          name: "Test User",
          email: "test@example.com",
          message: "This is a test webhook",
          startTime: new Date(Date.now() + 86400000).toISOString(),
          endTime: new Date(Date.now() + 90000000).toISOString(),
          status: "ACCEPTED",
          paid: false,
          attendees: [
            {
              name: "Test User",
              email: "test@example.com",
              timeZone: "America/New_York",
            },
          ],
          eventType: {
            title: "Test Event",
            duration: 60,
          },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        break;

      default:
        testData = {
          test: true,
          message: "This is a test webhook payload",
          timestamp: new Date().toISOString(),
        };
    }

    const payload: WebhookPayload = {
      event: testEventType,
      createdAt: new Date().toISOString(),
      data: testData,
    };

    // Queue test webhook delivery
    await this.queue.enqueue({
      webhookTriggerId: trigger.id,
      subscriberUrl: trigger.subscriberUrl,
      secret: trigger.secret,
      payload,
      attempt: 0,
      maxAttempts: 1, // No retries for test webhooks
    });

    console.log(`Test webhook queued for trigger ${webhookTriggerId}`);
  }

  /**
   * Get the webhook queue instance
   */
  public getQueue(): WebhookQueue {
    return this.queue;
  }
}
