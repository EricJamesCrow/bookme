/** @format */

export const convertMinsToDays = (val: number) => {
  return val / (24 * 60);
};

export const convertSecsToDays = (val: number) => {
  return val / (24 * 60 * 60);
};

export const convertDaysToMins = (val: number) => {
  return val * (24 * 60);
};

export const convertDaysToSecs = (val: number) => {
  return val * (24 * 60 * 60);
};

export const formatMinsToString = (val: number) => {
  const hours = Math.floor(val / 60);
  const mins = val - hours * 60;
  return val === 0
    ? "0 min"
    : `${hours > 0 ? `${hours} hr${hours > 1 ? "s" : ""}` : ""} ${
        mins > 0 ? `${mins} min` : ""
      }`;
};

export const formatMinBooking = (val: number) => {
  if (val < 3600) {
    return { value: val / 60, type: "minutes" };
  } else if (val < 86400) {
    if (val % 3600 === 0) {
      return { value: val / 3600, type: "hours" };
    } else {
      return { value: val / 60, type: "minutes" };
    }
  } else {
    if (val % 86400 === 0) {
      return { value: val / (3600 * 24), type: "days" };
    } else {
      return { value: val / 3600, type: "hours" };
    }
  }
};

export const convertMinBookingToSecs = (obj: {
  type: string;
  value: number;
}) => {
  const { value, type } = obj;
  if (type === "minutes") return value * 60;
  else if (type === "hours") return value * 3600;
  else if (type === "days") return value * 86400;
};
