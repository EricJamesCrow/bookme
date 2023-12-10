import { StateCreator } from "zustand";

// utils
import { 
    updateURLParameter, 
    getMonthFromURL, 
    getDayFromURL, 
    getTimeFromURL 
} from "@lib/utils/params-utils";

// types
import CalendarParamsSlice from "../types/iCalendarParamsSlice";

const createParamsSlice: StateCreator<CalendarParamsSlice> = (set) => ({
    selectedTime: null,
    setSelectedTime: (time) => {
        const newUrl = new URL(window.location.href);
        updateURLParameter('time', time, newUrl);
        set({ selectedTime: time });
    },
    clearSelectedTime: () => set({ selectedTime: null }),
    day: undefined,
    setDay: (day) => {
        const newUrl = new URL(window.location.href);
        const dayString = day ? day.toISOString().split('T')[0] : null;
        updateURLParameter('day', dayString, newUrl);
        set({ day });
    },
    clearDay: () => set({ day: undefined }),
    month: undefined,
    setMonth: (month) => {
        const newUrl = new URL(window.location.href);
        const monthString = month ? `${month.getFullYear()}-${(month.getMonth() + 1).toString().padStart(2, '0')}` : null;
        updateURLParameter('month', monthString, newUrl);
        set({ month });
    },
    clearMonth: () => set({ month: undefined }),
});

export default createParamsSlice;
