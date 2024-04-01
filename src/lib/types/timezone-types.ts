/** @format */

export interface TimeZone {
  label: string;
  timeZone: string;
  time?: string;
  twentyFourHourTime?: string;
}

export interface ZonesData {
  [area: string]: TimeZone[];
}
