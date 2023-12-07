// components
import BackArrowIcon from "@/components/ui/back-arrow-icon";
import TimezoneSelect from '@/components/event-type/timezone-select';
import { ScrollArea } from '@/components/ui/scroll-area'
import TimeButtons from '@/components/event-type/time-buttons';

// types
import { PickTimeProps } from '@/lib/types/event-type';

// utils
import { formatSimpleDate, getDay } from '@/lib/utils/calendar-utils';
import { convertDateToIntegerHours } from '@/lib/utils/timezone-utils';

const MobilePickTime: React.FC<PickTimeProps> = ({
    day,
    setDay,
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

    const duration = event.duration as number;
    const startTime = convertDateToIntegerHours(event.availability?.startTime as Date, timeZone);
    const endTime = convertDateToIntegerHours(event.availability?.endTime as Date, timeZone);

    const handleClick: React.MouseEventHandler<HTMLButtonElement> = (e) => {
        e.preventDefault();
        return setDay && setDay(undefined);
    }

    return (
        <div className={`transition-all duration-200 ease-in-out w-full ${day ? 'block sm:hidden' : 'hidden'} flex flex-col border-gray-200 bg-white`}>
            <aside className="relative w-full pb-4 px-4">
                <button aria-label="Go back" onClick={handleClick} className="absolute border border-gray-calendar-300 transition hover:bg-primary-50 rounded-full h-10 w-10 flex items-center justify-center">
                    <BackArrowIcon 
                    color={event.color}
                    />
                </button>
                <section className="w-full flex flex-col items-center mt-2 gap-2">
                    <header className="text-center">
                        <h3 className="mt-1 font-bold text-xl  text-gray-calendar-800">{getDay(day)}</h3>
                        <h2 className="mt-1 text-gray-calendar-500 font-semibold">{formatSimpleDate(day)}</h2>
                    </header>
                    <TimezoneSelect 
                    topView={true} 
                    timeZone={timeZone}
                    setTimeZone={setTimeZone}
                    is24HourFormat={is24HourFormat}
                    setIs24HourFormat={setIs24HourFormat}
                    />
                </section>
            </aside>
            <div className={`w-full border-t border-gray-200 p-4 flex flex-col items-center ${day ? 'sm:pr-0' : ''}`}>
                <section className={`flex flex-col ${day? "w-full" : ""}`}>
                    <ScrollArea className="h-[50vh]">
                        <header className="text-center">
                            <h2 className="font-bold text-gray-800 text-xl mt-3">Select a Time</h2>
                            <h2 className="w-full text-center text-gray-800 my-2 text-sm">{`${event.duration} min`}</h2>
                        </header>
                        <div className="p-4">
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
                        </div>
                    </ScrollArea>
                    <div className="ml-3">
                            <footer className="mt-6">
                                <button className='text-primary font-medium text-xs hover:underline'>Cookie Settings</button>
                            </footer>
                        </div>
                </section>
            </div>
        </div>
    )
}

export default MobilePickTime;