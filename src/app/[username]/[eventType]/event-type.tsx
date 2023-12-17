"use client";
import { useEffect, useState } from "react";

// store
import useCalendarStore from "@store/useCalendarStore";
import { useShallow } from 'zustand/react/shallow'

// components
import AppointmentDetails from "@/components/event-type/appointment-details";
import ScheduleSelector from "@/components/event-type/schedule-selector";
import MobileTimeSelector from "@/components/event-type/mobile-time-selector";
import FinalizeAppointment from "@/components/event-type/finalize-appointment";
import CalendarSkeleton from "@/components/event-type/calendar-skeleton";

// utils
import applyThemeColors, { ColorKey } from '@/lib/utils/theme-utils';
import { getDayFromURL, getMonthFromURL, getTimeFromURL } from "@/lib/utils/params-utils";

// types
import { EventType } from "@/lib/types/event-type";
import { Unavailability } from "@/lib/types/unavailability";

interface Props {
    name: string | null;
    event: EventType;
    unavailableTimes: Unavailability[];
}

const EventType: React.FC<Props> = ({ name, event, unavailableTimes }) =>  {      
    const [timeZoneUpdated, setTimeZoneUpdated] = useState(false);

    const { 
        setEvent, 
        setUnavailableTimes, 
        day, 
        showFinalizeAppointment,
        setShowFinalizeAppointment,
        setMonth,
        setDay,
        setSelectedTime,
        clearDay,
        clearMonth,
        clearTime,
        clearSelectedTime
    } = useCalendarStore(useShallow(state => ({
        setEvent: state.setEvent,
        setUnavailableTimes: state.setUnavailableTimes,
        day: state.day,
        showFinalizeAppointment: state.showFinalizeAppointment,
        setShowFinalizeAppointment: state.setShowFinalizeAppointment,
        setMonth: state.setMonth,
        setDay: state.setDay,
        setSelectedTime: state.setSelectedTime,
        clearDay: state.clearDay,
        clearMonth: state.clearMonth,
        clearTime: state.clearTime,
        clearSelectedTime: state.clearSelectedTime
    })));

    useEffect(() => {
        setEvent(event);
        setUnavailableTimes(unavailableTimes);
        setMonth(getMonthFromURL());
        setDay(getDayFromURL());

        const timeFromUrl: string | null = getTimeFromURL();
        if(timeFromUrl) {
            setSelectedTime(timeFromUrl);
            setShowFinalizeAppointment(true);
        }

        return () => {
            clearDay();
            clearMonth();
            clearTime();
            clearSelectedTime();
            setEvent(null);
            setUnavailableTimes([]);
            setShowFinalizeAppointment(false);
        }
    }, []);

    // set the theme colors
    useEffect(() => {
        const resetTheme = applyThemeColors(event.color as ColorKey);
        setTimeZoneUpdated(true);
        
        return resetTheme;
    }, [event.color])

    if(!timeZoneUpdated) return <CalendarSkeleton day={day} showFinalizeAppointment={showFinalizeAppointment}/>;

    return (
        <main className="my-4 w-full flex flex-col items-center sm:px-6">                                                                               
            <div className={`lg:overflow-clip transition-all duration-200 ease-in-out w-full sm:max-w-[680px] ${day || showFinalizeAppointment ? 'sm:flex lg:max-w-[1121px]' : 'lg:max-w-[876px]'} ${day && !showFinalizeAppointment ? 'hidden md:max-w-[830px]' : ''} min-h-[693px] flex flex-col lg:flex-row sm:rounded-xl sm:border border-gray-200 bg-white sm:shadow-md`}>
                <AppointmentDetails name={name} />

                {!showFinalizeAppointment && 
                <ScheduleSelector />}

                {showFinalizeAppointment && 
                <FinalizeAppointment />}
            </div>
            
            {!showFinalizeAppointment && 
            <MobileTimeSelector />}
        </main>
    )
}

export default EventType;