"use client";
import { useEffect, useState } from "react";

// components
import AppointmentInfo from "@/components/event-type/appointment-info";
import SelectDateTime from "@/components/event-type/select-date-time";
import MobilePickTime from "@/components/event-type/mobile-pick-time";
import EventDetails from "@/components/event-type/event-details";

// utils
import applyThemeColors, { ColorKey } from '@/lib/utils/theme-utils';

// hooks
import { useDateFromSearchParams } from "@/hooks/useSearchParams";

// types
import { EventType } from "@/lib/types/event-type";
import { Unavailability } from "@/lib/types/unavailability";

interface Props {
    name: string | null;
    event: EventType;
    unavailableTimes: Unavailability[];
}

const EventType: React.FC<Props> = ({ name, event, unavailableTimes }) =>  {
    // hook for getting the day and month from the url
    const { 
        day, 
        setDay, 
        month, 
        setMonth,
        selectedTime,
        setSelectedTime
      } = useDateFromSearchParams();
      
    const [time, setTime] = useState<string | null>(null);
    const [timeZone, setTimeZone] = useState(event.timeZone as string);
    const [is24HourFormat, setIs24HourFormat] = useState(false);
    const [showEventDetails, setShowEventDetails] = useState(false)
    const [timeZoneUpdated, setTimeZoneUpdated] = useState(false);

    const handleTimeZoneChange = (timeZone: string) => {
        setTimeZone(timeZone);
        localStorage.setItem('time.selectedTimeZone', timeZone);
    }

    const handle24HourFormatChange = (format: boolean) => {
        setIs24HourFormat(format);
        localStorage.setItem('time.is24h', format.toString());
    };

    const handleGoBack = () => {
        setShowEventDetails(false);
        setSelectedTime(null);
    }

    // when there is a time query param, show event details
    useEffect(() => {
        if(selectedTime) {
            setShowEventDetails(true);
        }
    }, [selectedTime])

    // when next is clicked, show event details
    useEffect(() => {
        if(showEventDetails && time) {
            setSelectedTime(time);
        }
    }, [showEventDetails])

    // reset time when day changes
    useEffect(() => {
        setTime(null);
    }, [day])

    // set the theme colors
    useEffect(() => {
        const resetTheme = applyThemeColors(event.color as ColorKey);
        setTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
        setTimeZoneUpdated(true);
        
        return resetTheme;
    }, [])

    // set the time zone and 24 hour format from local storage
    useEffect(() => {
        const savedTimeZone = localStorage.getItem('time.selectedTimeZone');
        const savedFormat = localStorage.getItem('time.is24h');
    
        if (savedTimeZone) {
            setTimeZone(savedTimeZone);
        } else {
            setTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
        }
    
        if (savedFormat) {
            setIs24HourFormat(savedFormat === 'true');
        }
    
    }, []);

    // if(!timeZoneUpdated) return (<main className="my-4 w-full flex flex-col items-center sm:px-6">
    //                                 <div className="w-full sm:max-w-[680px] lg:max-w-[300px] min-h-[693px] flex flex-col lg:flex-row sm:rounded-xl sm:border border-gray-200 bg-white sm:shadow-md"/>
    //                             </main>)

    if(!timeZoneUpdated) return null;

    return (
        <main className="my-4 w-full flex flex-col items-center sm:px-6">                                                                               
            <div className={`lg:overflow-clip transition-all duration-200 ease-in-out w-full sm:max-w-[680px] ${day || showEventDetails ? 'sm:flex lg:max-w-[1121px]' : 'lg:max-w-[876px]'} ${day && !showEventDetails ? 'hidden md:max-w-[830px]' : ''} min-h-[693px] flex flex-col lg:flex-row sm:rounded-xl sm:border border-gray-200 bg-white sm:shadow-md`}>
                <AppointmentInfo 
                    name={name} 
                    event={event} 
                    eventDetails={showEventDetails} 
                    goBack={handleGoBack}
                    timeZone={timeZone}
                    selectedTime={selectedTime}
                    date={day}
                    />

                {!showEventDetails && 
                <SelectDateTime 
                    day={day}
                    month={month}
                    setDay={setDay}
                    setMonth={setMonth}
                    event={event}
                    setEventTime={setShowEventDetails}
                    is24HourFormat={is24HourFormat}
                    setIs24HourFormat={handle24HourFormatChange}
                    selectedTime={time}
                    setSelectedTime={setTime}
                    timeZone={timeZone}
                    setTimeZone={handleTimeZoneChange}
                    unavailableTimes={unavailableTimes}
                    />}

                {showEventDetails && 
                <EventDetails 
                    date={day}
                    selectedTime={selectedTime}
                    event={event}
                    timeZone={timeZone}
                    />}
            </div>
            
            {!showEventDetails && 
            <MobilePickTime 
                day={day} 
                setDay={setDay}
                event={event}
                setEventTime={setShowEventDetails}
                is24HourFormat={is24HourFormat}
                setIs24HourFormat={handle24HourFormatChange}
                selectedTime={time}
                setSelectedTime={setTime}
                timeZone={timeZone}
                setTimeZone={handleTimeZoneChange}
                unavailableTimes={unavailableTimes}
                />}
        </main>
    )
}

export default EventType;