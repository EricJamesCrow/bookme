"use client";
import { useState } from "react";

// components
import { Calendar } from "@/components/event-type/calendar"
import { ScrollArea } from "@/components/ui/scroll-area"
import TimezoneSelect from "@/components/event-type/timezone-select"
import TimeSlots from "@/components/event-type/time-slots"

// types
import { EventType } from "@/lib/types/event-type";

// utils
import { formatFullDate } from "@/lib/utils/calendar-utils";
import { convertDateToDecimalHours } from "@/lib/utils/timezone-utils";
import { generateDisabledWeekdays } from "@/components/event-type/schedule-selector";

// store
import useCalendarStore from "@store/useCalendarStore";
import { useShallow } from 'zustand/react/shallow'

interface Props {
    event: EventType;
    day: Date | undefined;
    setDay: (day: Date | undefined) => void;
}

const ScheduleSelector: React.FC<Props> = ({ event, day, setDay }) => {
    const { 
        timeZone
    } = useCalendarStore(useShallow((state) => ({
        timeZone: state.timeZone,
    })));
    if (!event) return null;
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

    const handleDayChange = (day: Date | undefined) => {
        setDay(day);
    }
    return (
        <div className={`w-full border-t xl:border-t-0 xl:border-l border-gray-200 p-4 flex flex-col items-center ${day ? 'sm:pr-0' : ''} xl:items-start`}>
        <section className={`flex flex-col lg:items-start ${day ? "sm:w-full" : ""}`}>
            <header>
                <h2 className="hidden lg:block  font-bold text-gray-800 text-xl ml-4 mt-3">Select a Date & Time</h2>
                <h2 className="lg:hidden w-full text-center font-bold text-gray-800 my-2 text-xl">Select a Day</h2>
            </header>
            <div className="flex flex-row w-full">
                <div>
                    <div className="lg:mt-4 flex justify-center w-full">
                        <Calendar
                            mode="single"
                            disabled={disabledDays} 
                            fromDate={fromDate}
                            toDate={toDate}
                            selected={day}
                            onSelect={handleDayChange}
                            />
                    </div>
                    <div className="ml-3 mt-8">
                        <TimezoneSelect/>
                        {/* <footer className="my-4 block lg:hidden">
                            <button className='text-primary font-medium text-xs hover:underline'>Cookie Settings</button>
                        </footer> */}
                    </div>
                </div>
                <section className={`${day ? 'hidden sm:block' : 'hidden'} w-full`}>
                    <header className="mt-8">
                        <h3 className="ml-4 text-sm text-gray-calendar-900 lg:min-w-[175px]">{`${formatFullDate(day)}`}</h3>
                    </header>
                    <ScrollArea className="mt-4 p-4 w-full sm:h-[400px]">
                        <TimeSlots 
                            startHour={startTime} 
                            endHour={endTime} 
                            duration={duration}
                            date={day}
                            minimumBookingNotice={event.minimumBookingNotice}
                            />
                    </ScrollArea>
                </section>
            </div>
        </section>
    </div>
    )
}

export default ScheduleSelector;