/** @format */

import * as z from "zod";

export const googleWebhookSchema = z.object({
  xGoogChannelId: z.string().min(1, {
    message: "x-goog-channel-id header is required and cannot be empty.",
  }),
  xGoogChannelToken: z.string().min(1, {
    message: "x-goog-channel-token header is required and cannot be empty.",
  }),
});
