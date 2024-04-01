/** @format */

import { useCallback, useMemo, memo } from "react";

// store
import useStore from "@store/useStore";
import { useShallow } from "zustand/react/shallow";

interface TimeSlotBtnProps {
  time: string;
  isSelected: boolean;
  handleButtonClick: (time: string) => void;
  setShowFinalizeAppointment: (show: boolean) => void;
  setSelectedTime: (time: string) => void;
}

const TimeSlotBtn: React.FC<TimeSlotBtnProps> = memo(
  ({
    time,
    isSelected,
    handleButtonClick,
    setShowFinalizeAppointment,
    setSelectedTime,
  }) => {
    const handleClick: React.MouseEventHandler<HTMLButtonElement> = (e) => {
      e.preventDefault();
      handleButtonClick(time);
    };

    const handleNext: React.MouseEventHandler<HTMLButtonElement> = (e) => {
      e.preventDefault();
      setShowFinalizeAppointment(true);
      setSelectedTime(time);
    };

    return (
      <div className="w-full flex gap-1.5">
        <button
          onClick={handleClick}
          className={`transition-[width] duration-200 mb-2 ${
            isSelected
              ? "cursor-default w-1/2 text-white bg-gray-calendar-700"
              : "w-full text-primary border border-primary-100 hover:border-primary hover:border-2"
          } h-12 rounded-md font-bold`}
        >
          {time}
        </button>
        <button
          onClick={handleNext}
          className={`transition-width duration-200 ${
            isSelected ? "w-1/2" : "hidden"
          } h-12 rounded-md bg-primary text-white font-bold`}
        >
          Next
        </button>
      </div>
    );
  },
);

TimeSlotBtn.displayName = "TimeSlotBtn";

function decimalToHoursAndMinutes(
  decimalHours: number,
  is24HourFormat: boolean,
) {
  let hours = Math.floor(decimalHours);
  const minutes = Math.round((decimalHours - hours) * 60);

  // Check if the hours overflow into the next day
  if (hours >= 24) {
    hours -= 24; // Adjust hours to be in 0-23 range
  }

  if (is24HourFormat) {
    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}`;
  } else {
    const ampm = hours >= 12 ? "PM" : "AM";
    const twelveHour = hours % 12 || 12;

    return `${twelveHour.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")} ${ampm}`;
  }
}

interface TimeSlotsProps {
  startHour: number;
  endHour: number;
  duration: number;
  date: Date | undefined;
  minimumBookingNotice: number;
}

const TimeSlots: React.FC<TimeSlotsProps> = memo(
  ({ startHour, endHour, duration, date, minimumBookingNotice }) => {
    const {
      is24HourFormat,
      timeZone,
      unavailableTimes,
      setShowFinalizeAppointment,
      timeSlot,
      setTime,
      setSelectedTime,
    } = useStore(
      useShallow((state) => ({
        is24HourFormat: state.is24HourFormat,
        timeZone: state.timeZone,
        unavailableTimes: state.unavailableTimes,
        setShowFinalizeAppointment: state.setShowFinalizeAppointment,
        timeSlot: state.time,
        setTime: state.setTime,
        setSelectedTime: state.setSelectedTime,
      })),
    );

    const convertTo24Hour = (time: string | null) => {
      if (!time) return null;
      const [timePart, modifier] = time.split(" ");
      let [hours, minutes] = timePart.split(":").map(Number);

      if (modifier === "PM" && hours < 12) hours += 12;
      else if (modifier === "AM" && hours === 12) hours = 0;

      return `${hours.toString().padStart(2, "0")}:${minutes
        .toString()
        .padStart(2, "0")}`;
    };

    const isWithinMinimumNotice = (timeSlot: string) => {
      const is12HourFormat = /AM|PM/.test(timeSlot);
      const timeSlot24Hour = is12HourFormat
        ? convertTo24Hour(timeSlot)
        : timeSlot;

      // Ensure both dates are in the same timezone
      const timeSlotDateTime = new Date(
        `${date?.toISOString().split("T")[0]}T${timeSlot24Hour}`,
      );

      const nowInTimeZone = new Date(
        new Date().toLocaleString("en-US", { timeZone: timeZone }),
      );

      const minimumNotice = minimumBookingNotice * 60 * 1000;
      const timeDifference =
        timeSlotDateTime.getTime() - nowInTimeZone.getTime();

      return timeDifference < minimumNotice;
    };

    const doesOverlapWithUnavailability = (timeSlot: string) => {
      // Check if the timeSlot is in 12-hour format and convert if necessary
      const is12HourFormat = /AM|PM/.test(timeSlot);
      const timeSlot24Hour = is12HourFormat
        ? convertTo24Hour(timeSlot)
        : timeSlot;

      // Construct the Date object with the time slot
      const timeSlotDateTime = new Date(
        `${date?.toISOString().split("T")[0]}T${timeSlot24Hour}`,
      );
      const timeSlotInUTC = timeSlotDateTime.getTime();

      return unavailableTimes.some((unavailable) => {
        const startInUTC = new Date(unavailable.startTime).getTime();
        const endInUTC = new Date(unavailable.endTime).getTime();
        return timeSlotInUTC >= startInUTC && timeSlotInUTC < endInUTC;
      });
    };

    const times = useMemo(() => {
      const beforeMidnight = [];
      const afterMidnight = [];

      let currentTime = startHour;
      const increment = duration / 60;

      while (currentTime <= endHour) {
        const formattedTime = decimalToHoursAndMinutes(
          currentTime,
          is24HourFormat,
        );

        if (
          !isWithinMinimumNotice(formattedTime) &&
          !doesOverlapWithUnavailability(formattedTime)
        ) {
          if (currentTime >= 24) {
            afterMidnight.push(formattedTime);
          } else {
            beforeMidnight.push(formattedTime);
          }
        }

        currentTime += increment;
        if (currentTime > endHour) break; // Ensure we don't go past the endHour
        currentTime = parseFloat(currentTime.toFixed(2)); // Correct rounding errors
      }
      return [...afterMidnight, ...beforeMidnight];
    }, [
      startHour,
      endHour,
      duration,
      is24HourFormat,
      date,
      timeZone,
      unavailableTimes,
      minimumBookingNotice,
      doesOverlapWithUnavailability,
      isWithinMinimumNotice,
    ]);

    const handleButtonClick = useCallback(
      (time: string) => {
        setTime(time);
      },
      [setTime],
    );

    return (
      <div>
        {times.map((time, index) => (
          <TimeSlotBtn
            key={index} // Using index as key because time strings might not be unique
            time={time}
            isSelected={convertTo24Hour(time) === convertTo24Hour(timeSlot)}
            handleButtonClick={handleButtonClick}
            setShowFinalizeAppointment={setShowFinalizeAppointment}
            setSelectedTime={setSelectedTime}
          />
        ))}
        {times.length === 0 && (
          <p className="text-gray-calendar-700 text-center">
            No times available
          </p>
        )}
      </div>
    );
  },
);

TimeSlots.displayName = "TimeSlots";

export default TimeSlots;
