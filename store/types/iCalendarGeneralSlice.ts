/** @format */

// import { EventType } from "@/lib/types/event-type";
import { Unavailability } from "@/lib/types/unavailability";
import { Availability, EventType as ET, Location } from "@prisma/client";

export interface EventType extends ET {
  locations: Locations[];
  availability: Availability;
  periodStartDate: Date | null;
  periodEndDate: Date | null;
}
interface Locations extends Location {
  details: { src: string; name: string };
}
interface iCalendarGeneralSlice {
  event: EventType;
  setEvent: (event: EventType | null) => void;
  unavailableTimes: Unavailability[];
  setUnavailableTimes: (times: Unavailability[]) => void;
  showFinalizeAppointment: boolean;
  setShowFinalizeAppointment: (show: boolean) => void;
  time: string | null;
  setTime: (time: string | null) => void;
  clearTime: () => void;
}

export default iCalendarGeneralSlice;
