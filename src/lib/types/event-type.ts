import { Availability } from './availability';

export interface EventType {
    id: number;
    title: string;
    location: string;
    duration?: number | null;
    timeZone?: string | null;
    description?: string | null;
    periodStartDate: Date | null;
    periodEndDate: Date | null;
    availability: Availability | null;
}