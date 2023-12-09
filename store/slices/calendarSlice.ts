import { StateCreator } from "zustand";

// types
import CalendarSlice from "../types/CalendarSlice";

const createCalendarSlice: StateCreator<CalendarSlice> = (set, get) => ({
    is24HourFormat: typeof window !== 'undefined' ? localStorage.getItem('time.is24h') === 'true' : false,
    setIs24HourFormat: (format: boolean) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('time.is24h', format.toString());
        }
        set({ is24HourFormat: format });
    },
});

export default createCalendarSlice;