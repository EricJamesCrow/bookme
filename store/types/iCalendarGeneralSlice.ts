// import { EventType } from "@/lib/types/event-type";
import { Unavailability } from "@/lib/types/unavailability";
import { Availability, EventType, Location } from "@prisma/client";

interface Locations extends Location {
  details: { src: string, name: string }
}
interface iCalendarGeneralSlice {
  event: EventType & {
    locations: Locations[];
    availability: Availability;
    periodStartDate: Date | null;
    periodEndDate: Date | null;
  } | null;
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