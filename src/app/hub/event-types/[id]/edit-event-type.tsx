"use client";
import { useState } from "react";
import Image from 'next/image';
import Link from 'next/link';

// types
import { EventType } from "@/lib/types/event-type";
import { User } from '@prisma/client';

// components
import SideNav from '@/components/hub/event-types/edit-event-type/sidenav';
import AppointmentDetails from '@/components/hub/event-types/edit-event-type/appointment-details';
import ScheduleSelector from '@/components/hub/event-types/edit-event-type/schedule-selector';
import MobileTimeSelector from "@/components/hub/event-types/edit-event-type/mobile-time-selector";

interface Props {
    event: EventType;
    user: User;
}

const EditEventType: React.FC<Props> = ({ event, user }) => {
    const [day, setDay] = useState<Date | undefined>(undefined);
    return (
        <main className="flex h-screen">
            <SideNav event={event} user={user}/>
            <section className="p-4 h-full w-full bg-gray-calendar-50 hidden md:flex items-center justify-center">
                <div className={`w-full lg:overflow-clip transition-all max-w-[680px] ${day ? 'xl:max-w-[1121px]' : 'xl:max-w-[876px]'} min-h-[580px] rounded-xl border border-gray-200 shadow-md bg-white`}>
                    <div className='p-4 flex justify-between items-center h-[42px] text-xs bg-black text-white rounded-tl-xl rounded-tr-xl'>
                        <p className="font-medium">This is a preview. To book an event, share the link with your invitees.</p>
                        <Link className="flex gap-2 hover:underline" target="_blank" href={`${process.env.NEXTAUTH_URL}/${user.username}/${event.slug}`}>
                            <Image
                            src="/export.svg"
                            alt="Export Icon"
                            width={12}
                            height={12}
                            />
                            <span className="font-semibold">View Live Page</span>
                        </Link>
                    </div>
                    <div className={`flex flex-col xl:flex-row ${day ? "hidden lg:flex" : ""}`}>
                        <AppointmentDetails event={event} user={user}/>
                        <ScheduleSelector event={event} day={day} setDay={setDay}/>
                    </div>
                    <MobileTimeSelector event={event} day={day} setDay={setDay}/>
                </div>
            </section>
        </main>
    );
}

export default EditEventType;