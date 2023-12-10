import { StateCreator } from "zustand";

// types
import iCalendarGeneralSlice from "../types/iCalendarGeneralSlice";

const createCalendarGeneralSlice: StateCreator<iCalendarGeneralSlice> = (set) => ({
    event: null,
    setEvent: (event) => set({ event }),
    unavailableTimes: [],
    setUnavailableTimes: (times) => set({ unavailableTimes: times }),
    showFinalizeAppointment: false,
    setShowFinalizeAppointment: (show) => set({ showFinalizeAppointment: show }),
    time: null,
    setTime: (time) => set({ time }),
    clearTime: () => set({ time: null }),
});

export default createCalendarGeneralSlice;