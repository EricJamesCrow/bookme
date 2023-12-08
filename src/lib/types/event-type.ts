import { Availability } from './availability';
import { Unavailability } from './unavailability';

type Location = {
    id: number;
    type: string;
    details: any;
}

export interface EventType {
    id: number;
    title: string;
    slug: string;
    color: string;
    locations: Location[];
    duration?: number | null;
    timeZone?: string | null;
    description?: string | null;
    periodStartDate: Date | null;
    periodEndDate: Date | null;
    availability: Availability | null;
    disableGuests: boolean;
    minimumBookingNotice: number;
}

export interface PickTimeProps {
    day?: Date;
    month?: Date;
    setDay?: (newDay: Date | undefined) => void;
    setMonth?: (newMonth: Date ) => void;
    event: EventType;
    setEventTime: (time: boolean) => void;
    is24HourFormat: boolean;
    setIs24HourFormat: (format: boolean) => void;
    selectedTime: string | null;
    setSelectedTime: (time: string | null) => void;
    timeZone: string;
    setTimeZone: (timeZone: string) => void;
    unavailableTimes: Unavailability[];
}