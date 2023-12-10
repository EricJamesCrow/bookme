import { StateCreator } from "zustand";

// types
import iCalendarGeneralSlice from "../types/iCalendarGeneralSlice";

const createCalendarGeneralSlice: StateCreator<iCalendarGeneralSlice> = (set, get) => ({
    event: null,
    setEvent: (event) => set({ event }),
    unavailableTimes: [],
    setUnavailableTimes: (times) => set({ unavailableTimes: times }),
});

export default createCalendarGeneralSlice;