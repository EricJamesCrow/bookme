/** @format */

"use client";
import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { EventType } from "@prisma/client";

// components
import MeetingCard from "@/components/hub/event-types/meeting-card/page";

// shadcn
import { Combobox } from "@/components/ui/combobox";
import { Command, CommandInput } from "@/components/ui/command";
import { useShallow } from "zustand/react/shallow";
import useStore from "@store/useStore";
import { User } from "@prisma/client";

interface Props {
  name: string;
  username: string;
  events: EventType[];
  user: User;
}

const EventTypes: React.FC<Props> = ({ username, name, events, user }) => {
  const { setUser, setEvent } = useStore(useShallow((state) => state));

  useEffect(() => {
    if (user) setUser(user as User);
    setEvent(null);
  }, [user]);

  const [searchTerm, setSearchTerm] = useState<string>("");

  const handleSearchChange = (e: string) => {
    setSearchTerm(e);
  };

  const filteredEvents = useMemo(() => {
    if (!searchTerm) return events;
    const lowerCaseSearchTerm = searchTerm.toLowerCase();
    return events.filter((event) => {
      return event.title.toLowerCase().includes(lowerCaseSearchTerm);
    });
  }, [searchTerm, events]);

  return (
    <div className="bg-gray-calendar-50 mb-20 md:mb-0">
      <h1 className="font-bold text-gray-calendar-900 text-2xl mb-10">
        Event types
      </h1>
      <div className="mb-[27px] flex flex-col md:flex-row gap-4">
        <Combobox />
        <Command className="md:max-w-[289px] h-10 rounded-lg border justify-center">
          <CommandInput
            name="search-command-input-event-types"
            onValueChange={handleSearchChange}
            placeholder="Filter"
            autoComplete="off"
            className="focus:ring-0"
          />
        </Command>
      </div>
      <div className="mb-8 flex gap-2">
        <div className="flex items-center justify-center h-10 w-10 bg-gray-calendar-200 rounded-full">
          <span className="text-gray-calendar-900 text-xs font-bold">
            {name[0]}
          </span>
        </div>
        <div className="flex flex-col justify-between">
          <h2 className="text-gray-calendar-900 font-medium">{name}</h2>
          <Link
            href={`${process.env.NEXTAUTH_URL}/${username}`}
            target="_blank"
            className="text-primary font-medium"
          >{`https://bookme.com/${username}`}</Link>
        </div>
      </div>
      <hr className="bg-gray-calendar-300" />
      <section className="z-0 my-4 grid gap-8 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
        {filteredEvents.map((event) => (
          <MeetingCard key={event.id} username={username} event={event} />
        ))}
      </section>
      {filteredEvents.length === 0 && (
        <div className="flex flex-col items-center justify-center">
          <h2 className="text-gray-calendar-900 font-medium">
            No event types found
          </h2>
          <p className="text-gray-calendar-500 text-sm">
            Try adjusting your search to find what you&apos;re looking for.
          </p>
        </div>
      )}
    </div>
  );
};

export default EventTypes;
