import { StateCreator } from "zustand";

// utils
import { updateURLParameter, getMonthFromURL, getDayFromURL, getTimeFromURL } from "@lib/utils/params-utils";

// types
import CalendarSlice from "../types/CalendarSlice";

const createCalendarSlice: StateCreator<CalendarSlice> = (set, get) => ({
    selectedTime: getTimeFromURL(),
    setSelectedTime: (time) => {
        const newUrl = new URL(window.location.href);
        updateURLParameter('time', time, newUrl);
        set({ selectedTime: time });
    },
    day: getDayFromURL(),
    setDay: (day) => {
        const newUrl = new URL(window.location.href);
        const dayString = day ? day.toISOString().split('T')[0] : null;
        updateURLParameter('day', dayString, newUrl);
        set({ day });
    },
    month: getMonthFromURL(),
    setMonth: (month) => {
        const newUrl = new URL(window.location.href);
        const monthString = month ? `${month.getFullYear()}-${(month.getMonth() + 1).toString().padStart(2, '0')}` : null;
        updateURLParameter('month', monthString, newUrl);
        set({ month });
    },
    event: null,
    setEvent: (event) => set({ event }),
    unavailableTimes: [],
    setUnavailableTimes: (times) => set({ unavailableTimes: times }),
    is24HourFormat: typeof window !== 'undefined' ? localStorage.getItem('time.is24h') === 'true' : false,
    setIs24HourFormat: (format: boolean) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('time.is24h', format.toString());
        }
        set({ is24HourFormat: format });
    },
    timeZone: typeof window !== 'undefined' ? localStorage.getItem('time.zone') || Intl.DateTimeFormat().resolvedOptions().timeZone : Intl.DateTimeFormat().resolvedOptions().timeZone,
    setTimeZone: (timeZone: string) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('time.zone', timeZone);
        }
        set({ timeZone });
    },
});

export default createCalendarSlice;