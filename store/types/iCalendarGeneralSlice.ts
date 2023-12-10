import { EventType } from "@/lib/types/event-type";
import { Unavailability } from "@/lib/types/unavailability";

interface iCalendarGeneralSlice {
    event: EventType | null;
    setEvent: (event: EventType | null) => void;
    unavailableTimes: Unavailability[];
    setUnavailableTimes: (times: Unavailability[]) => void;
    }

export default iCalendarGeneralSlice;