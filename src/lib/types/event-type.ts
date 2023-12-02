import { Availability } from './availability';
import { Unavailability } from './unavailability';

export interface EventType {
    id: number;
    title: string;
    slug: string;
    color: string;
    duration?: number | null;
    timeZone?: string | null;
    description?: string | null;
    periodStartDate: Date | null;
    periodEndDate: Date | null;
    availability: Availability | null;
    disableGuests: boolean;
}

export interface PickTimeProps {
    day?: Date;
    month?: Date;
    handleDayChange?: (newDay: Date | undefined) => void;
    handleMonthChange?: (newMonth: Date ) => void;
    event: EventType;
    setEventTime: (event: boolean) => void;
    is24HourFormat: boolean;
    setIs24HourFormat: (format: boolean) => void;
    selectedTime: string | null;
    setSelectedTime: (time: string | null) => void;
    timeZone: string;
    setTimeZone: (timeZone: string) => void;
    unavailableTimes: Unavailability[];
}