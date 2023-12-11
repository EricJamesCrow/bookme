import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation'

// components
import BackArrowIcon from "@/components/ui/back-arrow-icon";

// utils
import { convertToDateTime } from './finalize-appointment';

// store
import useCalendarStore from "@store/useCalendarStore";
import { useShallow } from 'zustand/react/shallow'

function formatDateRange(startDate: Date, endDate: Date, timeZone: string, is24HourFormat: boolean): string {
    // Options for date formatting
    const dateOptions: Intl.DateTimeFormatOptions = {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: timeZone
    };

    // Options for time formatting, adjusted for 24-hour or 12-hour format
    const timeOptions: Intl.DateTimeFormatOptions = {
        hour: 'numeric',
        minute: 'numeric',
        hour12: !is24HourFormat,
        timeZone: timeZone
    };

    // Format the start and end times
    const formattedStartTime = new Intl.DateTimeFormat('en-US', timeOptions).format(startDate);
    const formattedEndTime = new Intl.DateTimeFormat('en-US', timeOptions).format(endDate);

    // Assuming both dates are on the same day, format only one date
    const formattedDate = new Intl.DateTimeFormat('en-US', dateOptions).format(startDate);

    return `${formattedStartTime} - ${formattedEndTime}, ${formattedDate}`;
}

interface Props {
    name: string | null;
}

const AppointmentDetails: React.FC<Props> = ({ name }) => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const backBtn = searchParams.get('back');
    const handleClick: React.MouseEventHandler<HTMLButtonElement> = (e) => {
        e.preventDefault();
        if(!showFinalizeAppointment) return router.back();
        setShowFinalizeAppointment(false);
        setSelectedTime(null);
    }
    const { 
        timeZone, 
        event, 
        day, 
        selectedTime, 
        setSelectedTime,
        is24HourFormat,
        showFinalizeAppointment,
        setShowFinalizeAppointment
    } = useCalendarStore(useShallow((state) => ({
        timeZone: state.timeZone,
        event: state.event,
        day: state.day,
        selectedTime: state.selectedTime,
        setSelectedTime: state.setSelectedTime,
        is24HourFormat: state.is24HourFormat,
        showFinalizeAppointment: state.showFinalizeAppointment,
        setShowFinalizeAppointment: state.setShowFinalizeAppointment
    })));
    if(!event) return null;

    const { startTime, endTime } = convertToDateTime(day, selectedTime, event.duration as number, timeZone);

    const formattedDateRange = formatDateRange(startTime as Date, endTime as Date, timeZone, is24HourFormat);

    return (
        <aside className="relative lg:w-45/100 sm:min-w-[390px] lg:max-w-[390px] pb-4 px-4 sm:pt-4 lg:p-8">
            {(backBtn === "1" || showFinalizeAppointment) && <button aria-label="Go back" onClick={handleClick} className='absolute lg:static border border-gray-calendar-300 transition hover:bg-primary-50 rounded-full h-10 w-10 flex items-center justify-center mb-6'>
                <BackArrowIcon 
                color={event.color}
                />
            </button>}
            <div className="flex flex-col h-full justify-between lg:ml-1">
                <section>
                    <header className="flex flex-col items-center gap-1 mt-4 lg:mt-0 lg:items-start">
                        <h2 className="text-gray-calendar-500 font-semibold">{name}</h2>
                        <h3 className="font-bold text-2xl text-gray-calendar-800 text-center lg:text-start">{event.title}</h3>
                    </header>
                    <div className="w-[80%] mx-auto sm:w-full flex flex-col items-start sm:items-center lg:items-start">
                        <div className="flex flex-wrap justify-center flex-col sm:items-start sm:flex-row lg:flex-col gap-3 mt-4 lg:mt-8">
                            <div className="flex gap-2">
                                <Image
                                    src="/clock.svg"
                                    alt="Clock image"
                                    width={20}
                                    height={20}
                                />
                                <span className="text-gray-calendar-500 font-semibold">{`${event.duration} min`}</span>
                            </div>
                            {event.locations && event.locations.map((location, index) => (
                                <div key={index} className="flex gap-2">
                                    <Image
                                        src={location.details.src}
                                        alt={`${location.details.name} image`}
                                        width={20}
                                        height={20}
                                    />
                                    <span className="text-gray-calendar-500 font-semibold">{location.details.name}</span>
                                </div>
                            ))}
                            {showFinalizeAppointment && (
                                <>
                                <div className="flex gap-2">
                                    <Image
                                        src="/calendar.svg"
                                        alt="Clock image"
                                        width={20}
                                        height={20}
                                    />
                                    <span className="text-gray-calendar-500 font-semibold">{formattedDateRange}</span>
                                </div>
                                <div className="flex gap-2">
                                    <Image
                                        src="/global.svg"
                                        alt="Clock image"
                                        width={20}
                                        height={20}
                                    />
                                    <span className="text-gray-calendar-500 font-semibold">{timeZone}</span>
                                </div>
                                </>
                            )}
                        </div>
                        <p className="sm:text-center mt-4 lg:mt-8 text-gray-calendar-600 text-sm lg:text-start">{event.description}</p>
                    </div>
                </section>
                <footer className={`${(backBtn === "1" || showFinalizeAppointment) ? 'mb-16' : ''} -ml-1 hidden lg:block`}>
                    <button className='text-primary font-medium text-xs hover:underline'>Cookie Settings</button>
                </footer>
            </div>
        </aside>
    )
}

export default AppointmentDetails;