// components
import { Calendar } from "@/components/event-type/calendar"
import { ScrollArea } from "@/components/ui/scroll-area"
import TimezoneSelect from "./timezone-select";
import TimeButtons from "./time-buttons";

// types
import { PickTimeProps } from "@/lib/types/event-type";

// utils
import { formatFullDate } from "@/lib/utils/calendar-utils";
import { convertDateToIntegerHours, convertDateToDecimalHours } from "@/lib/utils/timezone-utils";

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

const adjustEndTimeIfNeeded = (startTimeDecimal: number, endTimeDecimal: number): number => {
if (endTimeDecimal < startTimeDecimal) {
    endTimeDecimal += 24; // This assumes end time is no more than 24 hours after start time.
}
return endTimeDecimal;
};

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
    setTimeZone
    }) => {
    
    const fromDate = event.periodStartDate as Date;
    const toDate = event.periodEndDate as Date;
    const days = event.availability?.days as number[];
    const disabledDays = generateDisabledWeekdays(fromDate, toDate, days);

    const duration = event.duration as number;

    const startTime = convertDateToDecimalHours(event.availability?.startTime as Date, timeZone);
    const endTime = convertDateToDecimalHours(event.availability?.endTime as Date, timeZone);

    console.log(`${timeZone} start time: ${startTime}`)
    console.log(`end time: ${endTime}\n`)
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
                            disabled={disabledDays} 
                            fromDate={fromDate}
                            toDate={toDate}
                            mode="single"
                            selected={date}
                            onSelect={setDate}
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
                                <button className="text-primary font-medium text-xs hover:underline">Cookie Settings</button>
                            </footer>
                        </div>
                    </div>
                    <section className={`${date ? 'hidden sm:block' : 'hidden'} w-full`}>
                        <header className="mt-8">
                            <h3 className="ml-4 text-sm text-gray-calendar-900">{`${formatFullDate(date)}`}</h3>
                        </header>
                        <ScrollArea className="mt-4 p-4 w-full sm:h-[500px] lg:h-[550px]">
                            <TimeButtons 
                            startHour={startTime} 
                            endHour={endTime} 
                            duration={duration}
                            setEventTime={setEventTime}
                            selectedTime={selectedTime}
                            setSelectedTime={setSelectedTime}
                            is24HourFormat={is24HourFormat}
                            />
                        </ScrollArea>
                    </section>
                </div>
            </section>
        </div>
    )
}

export default SelectDateTime;