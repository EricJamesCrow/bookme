/** @format */

/**
 * Webhook Event Types
 *
 * These are the events that can trigger webhook deliveries.
 * Each event corresponds to a specific action in the BookMe system.
 */
export enum WebhookEventType {
  // Booking lifecycle events
  BOOKING_CREATED = "BOOKING_CREATED",
  BOOKING_CANCELLED = "BOOKING_CANCELLED",
  BOOKING_RESCHEDULED = "BOOKING_RESCHEDULED",
  BOOKING_REJECTED = "BOOKING_REJECTED",
  BOOKING_CONFIRMED = "BOOKING_CONFIRMED",

  // Payment events (for future payment integration)
  BOOKING_PAID = "BOOKING_PAID",
  BOOKING_PAYMENT_FAILED = "BOOKING_PAYMENT_FAILED",

  // Attendance events
  BOOKING_NO_SHOW = "BOOKING_NO_SHOW",

  // Form events (for future routing forms)
  FORM_SUBMITTED = "FORM_SUBMITTED",

  // Meeting events (for future video integration)
  MEETING_STARTED = "MEETING_STARTED",
  MEETING_ENDED = "MEETING_ENDED",
}

/**
 * Webhook Delivery Status
 */
export enum WebhookDeliveryStatus {
  PENDING = "PENDING",
  PROCESSING = "PROCESSING",
  SUCCESS = "SUCCESS",
  FAILED = "FAILED",
  RETRYING = "RETRYING",
}

/**
 * Base webhook payload structure
 */
export interface WebhookPayload<T = any> {
  event: WebhookEventType;
  createdAt: string; // ISO 8601 timestamp
  data: T;
}

/**
 * Webhook delivery attempt record
 */
export interface WebhookDeliveryAttempt {
  id: string;
  webhookTriggerId: number;
  attempt: number;
  status: WebhookDeliveryStatus;
  responseCode?: number;
  responseBody?: string;
  errorMessage?: string;
  deliveredAt?: Date;
  createdAt: Date;
}

/**
 * Webhook queue job structure
 */
export interface WebhookQueueJob {
  id: string;
  webhookTriggerId: number;
  subscriberUrl: string;
  secret: string | null;
  payload: WebhookPayload;
  attempt: number;
  maxAttempts: number;
  nextRetryAt: Date;
  createdAt: Date;
}

/**
 * Webhook trigger with delivery history
 */
export interface WebhookTriggerWithDeliveries {
  id: number;
  userId: number | null;
  teamId: number | null;
  eventTypeId: number | null;
  subscriberUrl: string;
  eventType: string;
  active: boolean;
  secret: string | null;
  createdAt: Date;
  deliveries?: WebhookDeliveryAttempt[];
}

/**
 * Retry configuration for webhook deliveries
 */
export interface WebhookRetryConfig {
  maxAttempts: number;
  retryDelays: number[]; // in milliseconds
}

/**
 * Default retry configuration
 * Exponential backoff: 1min, 5min, 15min, 1hr, 6hr
 */
export const DEFAULT_WEBHOOK_RETRY_CONFIG: WebhookRetryConfig = {
  maxAttempts: 5,
  retryDelays: [
    1 * 60 * 1000,      // 1 minute
    5 * 60 * 1000,      // 5 minutes
    15 * 60 * 1000,     // 15 minutes
    60 * 60 * 1000,     // 1 hour
    6 * 60 * 60 * 1000, // 6 hours
  ],
};

/**
 * Booking data structure for webhook payloads
 */
export interface BookingWebhookData {
  id: number;
  uuid: string;
  eventTypeId: number;
  userId: number | null;
  name: string;
  email: string;
  message: string | null;
  startTime: string;
  endTime: string;
  status: string;
  paid: boolean;
  attendees: {
    name: string;
    email: string;
    timeZone: string;
    locale?: string;
  }[];
  eventType?: {
    title: string;
    duration: number;
    description?: string;
  };
  createdAt: string;
  updatedAt: string;
  // Reschedule-specific fields (for BOOKING_RESCHEDULED events)
  previousStartTime?: string;
  previousEndTime?: string;
  rescheduledBy?: 'HOST' | 'ATTENDEE';
  rescheduledAt?: string;
}

/**
 * Payment data structure for webhook payloads (future)
 */
export interface PaymentWebhookData {
  id: number;
  bookingId: number;
  amount: number;
  currency: string;
  provider: string;
  externalId: string;
  status: string;
  createdAt: string;
}

/**
 * Form submission data structure for webhook payloads (future)
 */
export interface FormWebhookData {
  id: number;
  formId: number;
  responses: Record<string, any>;
  submittedAt: string;
}

/**
 * Meeting data structure for webhook payloads (future)
 */
export interface MeetingWebhookData {
  id: number;
  bookingId: number;
  provider: string;
  meetingUrl: string;
  startedAt?: string;
  endedAt?: string;
}
