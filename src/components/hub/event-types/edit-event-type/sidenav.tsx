"use client";
import { useState } from 'react';
import Image from 'next/image';

// components
import CalendarPreview from '@/components/hub/event-types/edit-event-type/calendar-preview'
import EventTypeSummary from './event-type-summary';
import EventDetails from './event-details';

// types
import { EventType } from "@/lib/types/event-type";
import { User } from '@prisma/client';

interface Props {
    event: EventType;
    user: User;
    day: Date | undefined;
    setDay: React.Dispatch<React.SetStateAction<Date | undefined>>;
}

const SideNav: React.FC<Props> = ({ 
    event, 
    user, 
    day, 
    setDay
 }) => {
    const [showPreview, setShowPreview] = useState(false);
    const [showEventDetails, setShowEventDetails] = useState(false);

    return (
    <aside className="bg-white h-full w-full md:min-w-[330px] md:max-w-[365px] border-r border-gray-calendar-200">
        {!showEventDetails && 
        <EventTypeSummary 
        event={event}
        user={user}
        showPreview={showPreview}
        setShowPreview={setShowPreview}
        showEventDetails={showEventDetails}
        setShowEventDetails={setShowEventDetails}/>}

        {showEventDetails &&
        <EventDetails 
        showPreview={showPreview}
        setShowPreview={setShowPreview}
        showEventDetails={showEventDetails}
        setShowEventDetails={setShowEventDetails}/>}

        {showPreview && 
        <section className="py-4 flex justify-center md:hidden">
            <CalendarPreview 
            className="max-w-[390px]"
            event={event} 
            user={user} 
            day={day} 
            setDay={setDay}/>
        </section>}
        
    </aside>
    )
}

export default SideNav;