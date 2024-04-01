/** @format */

// date-fns
import { format } from "date-fns";
import { utcToZonedTime } from "date-fns-tz";

// types
import { ZonesData } from "@/lib/types/timezone-types";

const convertDateToIntegerHours = (date: Date, timeZone: string) => {
  const timeString = new Date(date).toLocaleTimeString("en-US", {
    timeZone,
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
  });
  const [hours, minutes] = timeString.split(":").map(Number);
  const decimalHours = hours + minutes / 60;
  return Math.floor(decimalHours);
};

const convertDateToDecimalHours = (date: Date, timeZone: string): number => {
  const timeString = new Date(date).toLocaleTimeString("en-US", {
    timeZone,
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
  });
  const [hours, minutes] = timeString.split(":").map(Number);
  return hours + minutes / 60;
};

const getTimeForTimeZone = (
  timeZone: string,
): { time: string; twentyFourHour: string } => {
  const now = new Date();
  const zonedTime = utcToZonedTime(now, timeZone);
  return {
    time: format(zonedTime, "h:mm a"), // Returns time in '3:27 pm' format
    twentyFourHour: format(zonedTime, "HH:mm"), // Returns time in '15:27' format
  };
};

const searchTimeZones = (zones: ZonesData, searchTerm: string): ZonesData => {
  if (!searchTerm) {
    return zones;
  }

  const lowercasedSearchTerm = searchTerm.toLowerCase();

  // Filter zones based on the search term
  return Object.entries(zones).reduce((acc: ZonesData, [area, timeZones]) => {
    const matchedTimeZones = timeZones.filter((zone) =>
      zone.label.toLowerCase().includes(lowercasedSearchTerm),
    );

    if (matchedTimeZones.length > 0) {
      acc[area] = matchedTimeZones;
    }

    return acc;
  }, {});
};

export {
  convertDateToIntegerHours,
  convertDateToDecimalHours,
  getTimeForTimeZone,
  searchTimeZones,
};
