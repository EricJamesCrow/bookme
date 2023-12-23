import { type NextPage } from "next";
import Link from "next/link";
import Image from "next/image";

// components
import MeetingCard from "@/components/hub/event-types/meeting-card";

// shadcn
import { Combobox } from "@/components/ui/combobox";
import { Command, CommandInput } from "@/components/ui/command";
import { Checkbox } from "@/components/ui/checkbox";

const EventTypes: NextPage = () =>  {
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
                    <span className="text-gray-calendar-900 text-xs font-bold">E</span>
                </div>
                <div className="flex flex-col justify-between">
                    <h2 className="text-gray-calendar-900 font-medium">Eric C</h2>
                    <Link href="https://book-me-omega.vercel.app/ecrow5" className="text-primary font-medium">https://bookme.com/ecrow5</Link>
                </div>
            </div>
            <hr className="bg-gray-calendar-300"></hr>
            <section className="mt-4 grid gap-8 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                <MeetingCard />
                <MeetingCard />
                <MeetingCard />
                <MeetingCard />
                <MeetingCard />
                <MeetingCard />
            </section>
        </div>
    )
}

export default EventTypes;