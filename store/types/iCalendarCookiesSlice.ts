/** @format */

interface iCalendarCookiesSlice {
  is24HourFormat: boolean;
  setIs24HourFormat: (format: boolean) => void;
  timeZone: string;
  setTimeZone: (timeZone: string) => void;
}

export default iCalendarCookiesSlice;
