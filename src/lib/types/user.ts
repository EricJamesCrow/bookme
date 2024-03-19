import { Availability } from "./availability";
import { EventType } from "./event-type";
import { Unavailability } from "./unavailability";

export interface User {
  id?: number;
  // authProvider   AuthProvider
  providerId?: string | null;
  name?: string | null;
  email?: string | null;
  password?: string | null;
  username?: string | null;
  eventTypes?: EventType[];
  // credentials??:    Credential[]
  availability?: Availability[];
  unavailability?: Unavailability[];
  // bookings?: Booking[]
  // webhooks?: Webhook[]
  createdAt?: Date;
  updatedAt?: Date;
}