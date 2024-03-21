"use client";
import { useEffect, useState } from "react";

// types
// import { EventType } from "@/lib/types/event-type";
import { EventType } from "@prisma/client";

// components
import SideNav from "@/components/hub/event-types/edit-event-type/sidenav";
import CalendarPreview from "@/components/hub/event-types/edit-event-type/calendar-preview";
import { useShallow } from "zustand/react/shallow";
import useStore from "@store/useStore";

interface Props {
  event: EventType;
}

const EditEventType: React.FC<Props> = ({ event }) => {
  const [day, setDay] = useState<Date | undefined>(undefined);
  const { setEvent } = useStore(useShallow((state) => state));
  useEffect(() => {
    if (event) setEvent(event);
  }, [event]);
  return (
    <main className="flex h-screen bg-green-400">
      <SideNav event={event} day={day} setDay={setDay} />
      <section className="p-4 h-full w-full bg-gray-calendar-50 hidden md:flex items-center justify-center">
        <CalendarPreview day={day} setDay={setDay} />
      </section>
    </main>
  );
};

export default EditEventType;
