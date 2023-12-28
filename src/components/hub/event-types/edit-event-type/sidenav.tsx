"use client";
import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

// components
import EditEventMenuItem from '@/components/hub/event-types/edit-event-type/edit-event-menu-item';
import CalendarPreview from '@/components/hub/event-types/edit-event-type/calendar-preview'

// shadcn
import { ScrollArea } from '@components/ui/scroll-area';

// icons
import ForwardSquareIcon from '@/components/icons/forward-square';
import LinkIcon from '@components/icons/link';
import SettingsIcon from '@components/icons/settings';

// types
import { EventType } from "@/lib/types/event-type";
import { User } from '@prisma/client';

interface Props {
    event: EventType;
    user: User;
    day: Date | undefined;
    setDay: React.Dispatch<React.SetStateAction<Date | undefined>>;
}

const SideNav: React.FC<Props> = ({ event, user, day, setDay }) => {
    const router = useRouter();
    const isOn = true;
    const [showPreview, setShowPreview] = useState(false);
    return (
    <aside className="bg-white h-full w-full md:min-w-[330px] md:max-w-[365px] border-r border-gray-calendar-200">
        <div className="flex flex-col gap-4 p-4 pb-0 md:pb-4 border-b border-gray-calendar-200">
            <div className="flex justify-between">
                <button className="flex items-center gap-1.5 cursor-pointer">
                    <Image
                    src="/arrow-left.svg"
                    alt="Go back"
                    width={12}
                    height={12}
                    priority={true}
                    />
                    <span 
                    onClick={() => router.back()}
                    className="underline text-[10px] text-gray-calendar-900">Done</span>
                </button>
                <div className="flex items-center gap-4">
                    {!isOn && <div className="w-9 px-2 py-0.5 text-center rounded-sm bg-gray-calendar-200">
                        <span 
                        className="tracking-[1.53px] text-[9px] text-gray-calendar-700 font-extrabold">OFF</span>
                    </div>}
                    <SettingsIcon color={'#101828'}/>
                    <LinkIcon width={'16'} height={'16'} color={'#101828'}/>
                    <button className="bg-primary rounded-full flex items-center gap-1.5 px-3 h-[27px]">
                        <ForwardSquareIcon width={'14.2'} height={'16'} color={'#fff'} />
                        <span className="text-[10px] font-bold text-white">Share</span>
                    </button>
                </div>
            </div>
            <h3 className="font-bold text-lg">{event.title}</h3>
            <div className="flex md:hidden gap-4">
                <button 
                onClick={() => setShowPreview(false)} 
                className={`h-7 pb-2 hover:border-b-2  ${!showPreview ? 'border-b-2 cursor-default border-primary text-gray-calendar-900' : 'border-gray-calendar-400 text-gray-calendar-400 hover:text-gray-calendar-900'}`}>Edit</button>
                <button 
                onClick={() => setShowPreview(true)}
                className={`h-7 pb-2 hover:border-b-2 ${showPreview ? 'border-b-2 cursor-default border-primary text-gray-calendar-900' : 'border-gray-calendar-400 text-gray-calendar-400 hover:text-gray-calendar-900'}`}>Preview</button>
            </div>
        </div>
        <ScrollArea className={`${showPreview ? 'hidden md:block' : ''}`}>
            <EditEventMenuItem 
            icon="/sort.svg"
            title="Event Details"
            subheading={`${event.duration} min`}
            description="Google Meet"
            />
            <EditEventMenuItem
            icon="/profile-2user.svg"
            title="Host and invitees"
            subheading={`${user.name} (you)`}
            description="One-on-one event"
            />
            <EditEventMenuItem
            icon="/calendar-black.svg"
            title="Scheduling settings"
            subheading="60 rolling calendar days"
            description="Mon, Tue , Wed , Thur , Fri , Sat , Sun"
            />
            <EditEventMenuItem
            icon="/card.svg"
            title="Booking page options"
            subheading="Asking for name, email , +1 question"
            description="Bookme confirmation page"
            />
            <EditEventMenuItem
            icon="/messages.svg"
            title="Communications"
            subheading="BookMe invitations"
            description="No reminders or workflows"
            />
        </ScrollArea>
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