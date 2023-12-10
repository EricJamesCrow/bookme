import { EventType } from "@/lib/types/event-type";
import { Unavailability } from "@/lib/types/unavailability";

interface CalendarSlice {
    // day: Date | undefined;
    // setDay: (day: Date | undefined) => void;
    month: Date | undefined;
    setMonth: (month: Date) => void;
    // selectedTime: string | null;
    // setSelectedTime: (time: string | null) => void;
    event: EventType | null;
    setEvent: (event: EventType | null) => void;
    unavailableTimes: Unavailability[];
    setUnavailableTimes: (times: Unavailability[]) => void;
    is24HourFormat: boolean;
    setIs24HourFormat: (format: boolean) => void;
    timeZone: string;
    setTimeZone: (timeZone: string) => void;
    }

export default CalendarSlice;