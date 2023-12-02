"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
// components
import { Calendar } from "@/components/event-type/calendar"
import { ScrollArea } from "@/components/ui/scroll-area"
import TimezoneSelect from "./timezone-select";
import TimeButtons from "./time-buttons";

// types
import { PickTimeProps } from "@/lib/types/event-type";

// utils
import { formatFullDate } from "@/lib/utils/calendar-utils";
import { convertDateToDecimalHours } from "@/lib/utils/timezone-utils";

function generateDisabledWeekdays(
    fromDate: Date,
    toDate: Date,
    weekdays: number[]
  ): Date[] {
    const disabledDates: Date[] = [];
    let currentDate = new Date(fromDate);
    
    while (currentDate <= toDate) {
      if (weekdays.includes(currentDate.getDay())) {
        disabledDates.push(new Date(currentDate));
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }
  
    if (weekdays.includes(toDate.getDay())) {
      disabledDates.push(new Date(toDate));
    }
    
    return disabledDates;
  }

const SelectDateTime: React.FC<PickTimeProps> = ({ 
    date, 
    event, 
    setDate, 
    setEventTime,
    is24HourFormat, 
    setIs24HourFormat, 
    selectedTime, 
    setSelectedTime, 
    timeZone, 
    setTimeZone,
    unavailableTimes
    }) => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const dayParams = searchParams.get('day');
    const monthParams = searchParams.get('month');
  
    /**
     * Functions to parse monthParams into a Date object
     * @param params 
     * @returns 
     */
    // Function to parse monthParams into a Date object
    const parseMonthParams = (params: string | null): Date => {
      if (params) {
        const [year, month] = params.split('-').map(Number);
        return new Date(year, month - 1, 1); // month - 1 because JS months are 0-indexed
      }
      return new Date(); // Defaults to current date
    };
  
    // State for the month
    const [month, setMonth] = useState<Date>(parseMonthParams(monthParams));
  
    useEffect(() => {
      setMonth(parseMonthParams(monthParams));
    }, [monthParams]);
  
    useEffect(() => {
      if (!monthParams) {
        const currentYear = month.getFullYear();
        const currentMonth = month.getMonth() + 1; // JavaScript months are 0-indexed
        const monthString = currentMonth < 10 ? `0${currentMonth}` : `${currentMonth}`;
        router.push(`?month=${currentYear}-${monthString}`, { 
          scroll: false 
        });
      }
    }, []);
  
    const handleMonthChange = (newMonth: Date) => {
      const year = newMonth.getFullYear();
      const month = newMonth.getMonth() + 1; // JavaScript months are 0-indexed
      const monthString = month < 10 ? `0${month}` : `${month}`;
  
      // Update the month state
      setMonth(newMonth);
  
      // Update the URL with the new month
      router.push(`?month=${year}-${monthString}`, { 
        scroll: false 
      });
    };

    // Function to parse dayParams into a Date object
    const parseDayParams = (params: string | null): Date | undefined => {
        if (params) {
          const [year, month, day] = params.split('-').map(Number);
          return new Date(year, month - 1, day); // month - 1 because JS months are 0-indexed
        }
        return undefined;
      };

    // State for the day
    const [day, setDay] = useState<Date | undefined>(parseDayParams(dayParams));

    useEffect(() => {
        setDay(parseDayParams(dayParams));
        setDate(parseDayParams(dayParams));
    }, [dayParams]);

    const handleDayChange = (newDay: Date | undefined) => {
        if (newDay) {
          const year = newDay.getFullYear();
          const month = newDay.getMonth() + 1; // JavaScript months are 0-indexed
          const day = newDay.getDate();
          const monthString = month < 10 ? `0${month}` : `${month}`;
          const dayString = day < 10 ? `0${day}` : `${day}`;
      
          // Update the day state
          setDay(newDay);
          setDate(newDay);
      
          // Update the URL with the new day
          router.push(`?month=${monthParams}&?day=${year}-${monthString}-${dayString}`, { 
            scroll: false 
          });
        } else {
          // Handle the scenario where newDay is undefined
          // For example, clear the day state or update the URL differently
          setDay(undefined);
          setDate(undefined);
      
          // Update the URL to reflect that no day is selected
          // This is optional and depends on your application's logic
          router.push(`?month=${monthParams}`, { 
            scroll: false 
          });
        }
      };

    const fromDate = event.periodStartDate as Date;
    const toDate = event.periodEndDate as Date;
    const days = event.availability?.days as number[];
    const disabledDays = generateDisabledWeekdays(fromDate, toDate, days);

    const duration = event.duration as number;

    const startTime = convertDateToDecimalHours(event.availability?.startTime as Date, timeZone);
    let endTime = convertDateToDecimalHours(event.availability?.endTime as Date, timeZone);

    if (endTime < startTime) {
        endTime += 24;
    }

    return (
        <div className={`w-full border-t lg:border-t-0 lg:border-l border-gray-200 p-4 flex flex-col items-center ${date ? 'sm:pr-0' : ''} lg:items-start`}>
            <section className={`flex flex-col md:items-start ${date ? "sm:w-full" : ""}`}>
                <header>
                    <h2 className="hidden sm:block  font-bold text-gray-800 text-xl ml-4 mt-3">Select a Date & Time</h2>
                    <h2 className="sm:hidden w-full text-center font-bold text-gray-800 my-2 text-xl">Select a Day</h2>
                </header>
                <div className="flex flex-row w-full">
                    <div>
                        <div className="sm:mt-4 flex justify-center w-full">
                            <Calendar
                            mode="single"
                            disabled={disabledDays} 
                            fromDate={fromDate}
                            toDate={toDate}
                            selected={day}
                            onSelect={handleDayChange}
                            month={month}
                            onMonthChange={handleMonthChange}
                            />
                        </div>
                        <div className="ml-3 mt-8">
                            <TimezoneSelect 
                            timeZone={timeZone}
                            setTimeZone={setTimeZone}
                            is24HourFormat={is24HourFormat}
                            setIs24HourFormat={setIs24HourFormat}
                            />
                            <footer className="my-4 block lg:hidden">
                                <button className='text-primary font-medium text-xs hover:underline'>Cookie Settings</button>
                            </footer>
                        </div>
                    </div>
                    <section className={`${date ? 'hidden sm:block' : 'hidden'} lg:min-w-[165px] w-full`}>
                        <header className="mt-8">
                            <h3 className="ml-4 text-sm text-gray-calendar-900">{`${formatFullDate(date)}`}</h3>
                        </header>
                        <ScrollArea className="mt-4 p-4 w-full sm:h-[500px]">
                            <TimeButtons 
                            startHour={startTime} 
                            endHour={endTime} 
                            duration={duration}
                            setEventTime={setEventTime}
                            selectedTime={selectedTime}
                            setSelectedTime={setSelectedTime}
                            is24HourFormat={is24HourFormat}
                            date={date}
                            timeZone={timeZone}
                            unavailableTimes={unavailableTimes}
                            />
                        </ScrollArea>
                    </section>
                </div>
            </section>
        </div>
    )
}

export default SelectDateTime;