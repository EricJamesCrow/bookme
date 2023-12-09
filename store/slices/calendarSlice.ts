import { StateCreator } from "zustand";

// types
import CalendarSlice from "../types/CalendarSlice";

const createCalendarSlice: StateCreator<CalendarSlice> = (set, get) => ({
    is24HourFormat: localStorage.getItem('time.is24h') === 'true',
    setIs24HourFormat: (format: boolean) => set({ is24HourFormat: format }),
    });

export default createCalendarSlice;