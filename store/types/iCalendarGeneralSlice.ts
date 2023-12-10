import { EventType } from "@/lib/types/event-type";
import { Unavailability } from "@/lib/types/unavailability";

interface iCalendarGeneralSlice {
    event: EventType | null;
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