"use client";
import { useState } from "react";

// types
import { EventType } from "@/lib/types/event-type";
import { User } from '@prisma/client';

// components
import SideNav from '@/components/hub/event-types/edit-event-type/sidenav';
import CalendarPreview from "@/components/hub/event-types/edit-event-type/calendar-preview";

interface Props {
    event: EventType;
    user: User;
}

const EditEventType: React.FC<Props> = ({ event, user }) => {
    const [day, setDay] = useState<Date | undefined>(undefined);
    return (
        <main className="flex h-screen">
            <SideNav event={event} user={user} day={day} setDay={setDay}/>
            <section className="p-4 h-full w-full bg-gray-calendar-50 hidden md:flex items-center justify-center">
                <CalendarPreview event={event} user={user} day={day} setDay={setDay}/>
            </section>
        </main>
    );
}

export default EditEventType;