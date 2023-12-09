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
    day,
    month,
    setDay,
    setMonth,
    event, 
    setEventTime,
    is24HourFormat, 
    setIs24HourFormat, 
    selectedTime, 
    setSelectedTime, 
    timeZone, 
    setTimeZone,
    unavailableTimes
    }) => {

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
        <div className={`w-full border-t lg:border-t-0 lg:border-l border-gray-200 p-4 flex flex-col items-center ${day ? 'sm:pr-0' : ''} lg:items-start`}>
            <section className={`flex flex-col md:items-start ${day ? "sm:w-full" : ""}`}>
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
                                onSelect={setDay}
                                month={month}
                                onMonthChange={setMonth}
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
                    <section className={`${day ? 'hidden sm:block' : 'hidden'} w-full`}>
                        <header className="mt-8">
                            <h3 className="ml-4 text-sm text-gray-calendar-900 lg:min-w-[175px]">{`${formatFullDate(day)}`}</h3>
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
                                date={day}
                                timeZone={timeZone}
                                unavailableTimes={unavailableTimes}
                                minimumBookingNotice={event.minimumBookingNotice}
                                />
                        </ScrollArea>
                    </section>
                </div>
            </section>
        </div>
    )
}

export default SelectDateTime;