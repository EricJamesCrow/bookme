/** @format */

import { StateCreator } from "zustand";

// types
import iCalendarCookiesSlice from "../types/iCalendarCookiesSlice";

const createCalendarCookiesSlice: StateCreator<iCalendarCookiesSlice> = (
  set,
) => ({
  is24HourFormat:
    typeof window !== "undefined"
      ? localStorage.getItem("time.is24h") === "true"
      : false,
  setIs24HourFormat: (format: boolean) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("time.is24h", format.toString());
    }
    set({ is24HourFormat: format });
  },
  timeZone:
    typeof window !== "undefined"
      ? localStorage.getItem("time.zone") ||
        Intl.DateTimeFormat().resolvedOptions().timeZone
      : Intl.DateTimeFormat().resolvedOptions().timeZone,
  setTimeZone: (timeZone: string) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("time.zone", timeZone);
    }
    set({ timeZone });
  },
});

export default createCalendarCookiesSlice;
