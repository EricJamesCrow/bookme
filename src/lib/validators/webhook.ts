/** @format */

import * as z from "zod";
import { WebhookEventType } from "@/lib/types/webhook";

/**
 * Webhook creation schema
 */
export const CreateWebhookSchema = z.object({
  subscriberUrl: z
    .string()
    .url("Please provide a valid URL")
    .min(1, "Subscriber URL is required"),
  eventType: z.nativeEnum(WebhookEventType, {
    errorMap: () => ({ message: "Invalid event type" }),
  }),
  eventTypeId: z.number().int().positive().optional(),
  active: z.boolean().default(true),
});

export type CreateWebhook = z.infer<typeof CreateWebhookSchema>;

/**
 * Webhook update schema
 */
export const UpdateWebhookSchema = z.object({
  subscriberUrl: z.string().url("Please provide a valid URL").optional(),
  eventType: z
    .nativeEnum(WebhookEventType, {
      errorMap: () => ({ message: "Invalid event type" }),
    })
    .optional(),
  active: z.boolean().optional(),
  eventTypeId: z.number().int().positive().optional().nullable(),
});

export type UpdateWebhook = z.infer<typeof UpdateWebhookSchema>;

/**
 * Webhook test payload schema
 */
export const TestWebhookSchema = z.object({
  eventType: z.nativeEnum(WebhookEventType).optional(),
});

export type TestWebhook = z.infer<typeof TestWebhookSchema>;

/**
 * Webhook delivery query schema
 */
export const WebhookDeliveryQuerySchema = z.object({
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 50))
    .pipe(z.number().int().min(1).max(100)),
  offset: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 0))
    .pipe(z.number().int().min(0)),
  status: z.enum(["PENDING", "PROCESSING", "SUCCESS", "FAILED", "RETRYING"]).optional(),
});

export type WebhookDeliveryQuery = z.infer<typeof WebhookDeliveryQuerySchema>;
