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

// utils
import applyThemeColors, { ColorKey } from '@/lib/utils/theme-utils';

// types
import { EventType } from "@/lib/types/event-type";
import { Unavailability } from "@/lib/types/unavailability";

interface Props {
    name: string | null;
    event: EventType;
    unavailableTimes: Unavailability[];
}

const EventType: React.FC<Props> = ({ name, event, unavailableTimes }) =>  {      
    const [time, setTime] = useState<string | null>(null);
    const [showFinalizeAppointment, setShowFinalizeAppointment] = useState(false)
    const [timeZoneUpdated, setTimeZoneUpdated] = useState(false);

    const { setEvent, setUnavailableTimes, day, selectedTime, setSelectedTime } = useCalendarStore(useShallow(state => ({
        setEvent: state.setEvent,
        setUnavailableTimes: state.setUnavailableTimes,
        day: state.day,
        selectedTime: state.selectedTime,
        setSelectedTime: state.setSelectedTime,
    })));

    useEffect(() => {
        setEvent(event);
        setUnavailableTimes(unavailableTimes);
    }, [event, unavailableTimes, setEvent, setUnavailableTimes]);

    const handleGoBack = () => {
        setShowFinalizeAppointment(false);
        setSelectedTime(null);
    }

    // when there is a time query param, show event details
    useEffect(() => {
        if(selectedTime) {
            setShowFinalizeAppointment(true);
        }
    }, [selectedTime])

    // when next is clicked, show event details
    useEffect(() => {
        if(showFinalizeAppointment && time) {
            setSelectedTime(time);
        }
    }, [showFinalizeAppointment, time, setSelectedTime])

    // reset time when day changes
    useEffect(() => {
        setTime(null);
    }, [day])

    // set the theme colors
    useEffect(() => {
        const resetTheme = applyThemeColors(event.color as ColorKey);
        setTimeZoneUpdated(true);
        
        return resetTheme;
    }, [event.color])

    if(!timeZoneUpdated) return null;

    return (
        <main className="my-4 w-full flex flex-col items-center sm:px-6">                                                                               
            <div className={`lg:overflow-clip transition-all duration-200 ease-in-out w-full sm:max-w-[680px] ${day || showFinalizeAppointment ? 'sm:flex lg:max-w-[1121px]' : 'lg:max-w-[876px]'} ${day && !showFinalizeAppointment ? 'hidden md:max-w-[830px]' : ''} min-h-[693px] flex flex-col lg:flex-row sm:rounded-xl sm:border border-gray-200 bg-white sm:shadow-md`}>
                <AppointmentDetails
                    name={name} 
                    showFinalizeAppointment={showFinalizeAppointment} 
                    goBack={handleGoBack}
                    />

                {!showFinalizeAppointment && 
                <ScheduleSelector
                    setShowFinalizeAppointment={setShowFinalizeAppointment}
                    selectedTime={time}
                    setSelectedTime={setTime}
                    />}

                {showFinalizeAppointment && 
                <FinalizeAppointment />}
            </div>
            
            {!showFinalizeAppointment && 
            <MobileTimeSelector 
                setShowFinalizeAppointment={setShowFinalizeAppointment}
                selectedTime={time}
                setSelectedTime={setTime}
                />}
        </main>
    )
}

export default EventType;