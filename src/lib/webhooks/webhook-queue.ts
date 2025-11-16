/** @format */

import crypto from "crypto";
import {
  WebhookPayload,
  WebhookQueueJob,
  WebhookDeliveryStatus,
  DEFAULT_WEBHOOK_RETRY_CONFIG,
  WebhookDeliveryAttempt,
} from "@/lib/types/webhook";

/**
 * WebhookQueue
 *
 * In-memory queue system for webhook deliveries with retry logic.
 *
 * TODO: For production, migrate to Redis/BullMQ for:
 * - Persistence across server restarts
 * - Distributed processing
 * - Better monitoring and observability
 * - Advanced rate limiting
 *
 * Current implementation:
 * - In-memory queue with setInterval processor
 * - Exponential backoff retry logic
 * - Delivery tracking stored in memory
 * - Rate limiting per subscriber URL
 */
export class WebhookQueue {
  private static instance: WebhookQueue;
  private queue: Map<string, WebhookQueueJob> = new Map();
  private deliveryHistory: Map<string, WebhookDeliveryAttempt[]> = new Map();
  private processing: Set<string> = new Set();
  private processorInterval: NodeJS.Timeout | null = null;
  private rateLimiter: Map<string, number[]> = new Map(); // URL -> timestamps

  // Rate limit: max 10 requests per minute per subscriber
  private readonly RATE_LIMIT_MAX = 10;
  private readonly RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute

  private constructor() {
    this.startProcessor();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): WebhookQueue {
    if (!WebhookQueue.instance) {
      WebhookQueue.instance = new WebhookQueue();
    }
    return WebhookQueue.instance;
  }

  /**
   * Start the queue processor
   * Processes jobs every 30 seconds
   */
  private startProcessor(): void {
    if (this.processorInterval) {
      return; // Already running
    }

    console.log("Starting webhook queue processor...");

    this.processorInterval = setInterval(async () => {
      await this.processQueue();
    }, 30 * 1000); // Process every 30 seconds
  }

  /**
   * Stop the queue processor
   */
  public stopProcessor(): void {
    if (this.processorInterval) {
      clearInterval(this.processorInterval);
      this.processorInterval = null;
      console.log("Webhook queue processor stopped");
    }
  }

  /**
   * Enqueue a webhook delivery job
   */
  public async enqueue(
    job: Omit<WebhookQueueJob, "id" | "nextRetryAt" | "createdAt">,
  ): Promise<string> {
    const jobId = crypto.randomUUID();
    const now = new Date();

    const queueJob: WebhookQueueJob = {
      id: jobId,
      ...job,
      nextRetryAt: now,
      createdAt: now,
    };

    this.queue.set(jobId, queueJob);

    console.log(
      `Webhook job ${jobId} enqueued for ${job.subscriberUrl} (attempt ${job.attempt + 1})`,
    );

    return jobId;
  }

  /**
   * Process the queue
   * Handles concurrent deliveries with rate limiting
   */
  private async processQueue(): Promise<void> {
    if (this.queue.size === 0) {
      return;
    }

    console.log(`Processing webhook queue (${this.queue.size} jobs pending)...`);

    const now = new Date();
    const jobsToProcess: WebhookQueueJob[] = [];

    // Find jobs ready for delivery
    for (const [jobId, job] of this.queue.entries()) {
      if (this.processing.has(jobId)) {
        continue; // Skip jobs already being processed
      }

      if (job.nextRetryAt <= now) {
        jobsToProcess.push(job);
      }
    }

    // Process jobs concurrently (up to 10 at a time)
    const batchSize = 10;
    for (let i = 0; i < jobsToProcess.length; i += batchSize) {
      const batch = jobsToProcess.slice(i, i + batchSize);
      await Promise.allSettled(
        batch.map((job) => this.deliverWebhook(job)),
      );
    }
  }

  /**
   * Check rate limit for a subscriber URL
   */
  private checkRateLimit(subscriberUrl: string): boolean {
    const now = Date.now();
    const timestamps = this.rateLimiter.get(subscriberUrl) || [];

    // Remove timestamps outside the window
    const recentTimestamps = timestamps.filter(
      (ts) => now - ts < this.RATE_LIMIT_WINDOW,
    );

    if (recentTimestamps.length >= this.RATE_LIMIT_MAX) {
      console.log(`Rate limit exceeded for ${subscriberUrl}`);
      return false; // Rate limit exceeded
    }

    // Add current timestamp
    recentTimestamps.push(now);
    this.rateLimiter.set(subscriberUrl, recentTimestamps);

    return true;
  }

  /**
   * Deliver a webhook
   */
  private async deliverWebhook(job: WebhookQueueJob): Promise<void> {
    const { id: jobId, subscriberUrl, secret, payload, attempt } = job;

    // Mark as processing
    this.processing.add(jobId);

    try {
      // Check rate limit
      if (!this.checkRateLimit(subscriberUrl)) {
        // Reschedule for 1 minute later
        const nextRetryAt = new Date(Date.now() + 60 * 1000);
        this.queue.set(jobId, { ...job, nextRetryAt });
        this.processing.delete(jobId);
        return;
      }

      console.log(
        `Delivering webhook ${jobId} to ${subscriberUrl} (attempt ${attempt + 1}/${job.maxAttempts})`,
      );

      // Create delivery attempt record
      const attemptId = crypto.randomUUID();
      const deliveryAttempt: WebhookDeliveryAttempt = {
        id: attemptId,
        webhookTriggerId: job.webhookTriggerId,
        attempt: attempt + 1,
        status: WebhookDeliveryStatus.PROCESSING,
        createdAt: new Date(),
      };

      this.recordDeliveryAttempt(job.webhookTriggerId, deliveryAttempt);

      // Prepare headers
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        "X-BookMe-Webhook-Id": job.webhookTriggerId.toString(),
        "X-BookMe-Event": payload.event,
        "X-BookMe-Delivery": attemptId,
      };

      // Add signature if secret exists
      if (secret) {
        const signature = this.generateSignature(payload, secret);
        headers["X-BookMe-Signature"] = signature;
      }

      // Send webhook
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30000); // 30s timeout

      try {
        const response = await fetch(subscriberUrl, {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

        clearTimeout(timeout);

        const responseBody = await response.text().catch(() => "");

        // Update delivery attempt
        if (response.ok) {
          // Success
          deliveryAttempt.status = WebhookDeliveryStatus.SUCCESS;
          deliveryAttempt.responseCode = response.status;
          deliveryAttempt.responseBody = responseBody.substring(0, 1000); // Limit size
          deliveryAttempt.deliveredAt = new Date();

          this.updateDeliveryAttempt(job.webhookTriggerId, attemptId, deliveryAttempt);

          // Remove from queue
          this.queue.delete(jobId);

          console.log(`Webhook ${jobId} delivered successfully`);
        } else {
          // HTTP error
          throw new Error(
            `HTTP ${response.status}: ${responseBody.substring(0, 200)}`,
          );
        }
      } catch (fetchError: any) {
        clearTimeout(timeout);

        // Delivery failed
        const errorMessage = fetchError.message || "Unknown error";

        deliveryAttempt.status = WebhookDeliveryStatus.FAILED;
        deliveryAttempt.errorMessage = errorMessage;

        this.updateDeliveryAttempt(job.webhookTriggerId, attemptId, deliveryAttempt);

        // Determine if we should retry
        const nextAttempt = attempt + 1;
        if (nextAttempt < job.maxAttempts) {
          // Schedule retry with exponential backoff
          const retryDelay =
            DEFAULT_WEBHOOK_RETRY_CONFIG.retryDelays[nextAttempt] ||
            DEFAULT_WEBHOOK_RETRY_CONFIG.retryDelays[
              DEFAULT_WEBHOOK_RETRY_CONFIG.retryDelays.length - 1
            ];

          const nextRetryAt = new Date(Date.now() + retryDelay);

          this.queue.set(jobId, {
            ...job,
            attempt: nextAttempt,
            nextRetryAt,
          });

          console.log(
            `Webhook ${jobId} failed, retrying in ${retryDelay / 1000}s (attempt ${nextAttempt + 1}/${job.maxAttempts})`,
          );
        } else {
          // Max retries reached
          console.error(
            `Webhook ${jobId} failed permanently after ${job.maxAttempts} attempts`,
          );
          this.queue.delete(jobId);
        }
      }
    } catch (error: any) {
      console.error(`Error processing webhook job ${jobId}:`, error);
      this.queue.delete(jobId); // Remove job on critical error
    } finally {
      this.processing.delete(jobId);
    }
  }

  /**
   * Generate HMAC-SHA256 signature
   */
  private generateSignature(payload: WebhookPayload, secret: string): string {
    const payloadString = JSON.stringify(payload);
    const hmac = crypto.createHmac("sha256", secret);
    hmac.update(payloadString);
    return hmac.digest("base64");
  }

  /**
   * Record a delivery attempt
   */
  private recordDeliveryAttempt(
    webhookTriggerId: number,
    attempt: WebhookDeliveryAttempt,
  ): void {
    const key = webhookTriggerId.toString();
    const history = this.deliveryHistory.get(key) || [];
    history.push(attempt);

    // Keep only last 100 attempts per webhook
    if (history.length > 100) {
      history.shift();
    }

    this.deliveryHistory.set(key, history);
  }

  /**
   * Update a delivery attempt
   */
  private updateDeliveryAttempt(
    webhookTriggerId: number,
    attemptId: string,
    updatedAttempt: WebhookDeliveryAttempt,
  ): void {
    const key = webhookTriggerId.toString();
    const history = this.deliveryHistory.get(key) || [];
    const index = history.findIndex((a) => a.id === attemptId);

    if (index !== -1) {
      history[index] = updatedAttempt;
      this.deliveryHistory.set(key, history);
    }
  }

  /**
   * Get delivery history for a webhook trigger
   */
  public getDeliveryHistory(
    webhookTriggerId: number,
    limit = 50,
    offset = 0,
  ): WebhookDeliveryAttempt[] {
    const key = webhookTriggerId.toString();
    const history = this.deliveryHistory.get(key) || [];

    // Return most recent first
    return history.slice().reverse().slice(offset, offset + limit);
  }

  /**
   * Get queue stats
   */
  public getStats() {
    return {
      queueSize: this.queue.size,
      processing: this.processing.size,
      totalDeliveries: Array.from(this.deliveryHistory.values()).reduce(
        (sum, history) => sum + history.length,
        0,
      ),
    };
  }

  /**
   * Clear delivery history (for testing/maintenance)
   */
  public clearDeliveryHistory(webhookTriggerId?: number): void {
    if (webhookTriggerId) {
      this.deliveryHistory.delete(webhookTriggerId.toString());
    } else {
      this.deliveryHistory.clear();
    }
  }
}
