import Link from "next/link";
import { EventType } from "@prisma/client";

// components
import MeetingCard from "@/components/hub/event-types/meeting-card/page";

// shadcn
import { Combobox } from "@/components/ui/combobox";
import { Command, CommandInput } from "@/components/ui/command";

interface Props {
    name: string;
    username: string;
    url?: string;
    events: EventType[];
}

const EventTypes: React.FC<Props> = ({ 
    username,
    name,
    url="https://book-me-omega.vercel.app/ecrow5",
    events,
}) =>  {
    return (
        <div>
            <h1 className="font-bold text-gray-calendar-900 text-2xl mb-10">Event types</h1>
            <div className="mb-[27px] flex flex-col md:flex-row gap-4">
                <Combobox />
                <Command className="md:max-w-[289px] h-10 rounded-lg border justify-center">
                    <CommandInput placeholder="Filter" className="focus:ring-0"/>
                </Command>
            </div>
            <div className="mb-8 flex gap-2">
                <div className="flex items-center justify-center h-10 w-10 bg-gray-calendar-200 rounded-full">
                    <span className="text-gray-calendar-900 text-xs font-bold">{name[0]}</span>
                </div>
                <div className="flex flex-col justify-between">
                    <h2 className="text-gray-calendar-900 font-medium">{name}</h2>
                    <Link href={`${process.env.NEXTAUTH_URL}/${username}`} target="_blank" className="text-primary font-medium">{`https://bookme.com/${username}`}</Link>
                </div>
            </div>
            <hr className="bg-gray-calendar-300"></hr>
            <section className="my-4 grid gap-8 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                {events.map((event) => (
                    <MeetingCard key={event.id} username={username} event={event}/>
                ))}
            </section>
        </div>
    )
}

export default EventTypes;