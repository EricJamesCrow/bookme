/** @format */

"use client";
import { useEffect, useState } from "react";
import { EventType } from "@store/types/iCalendarGeneralSlice";

// components
import SideNav from "@/components/hub/event-types/edit-event-type/sidenav";
import CalendarPreview from "@/components/hub/event-types/edit-event-type/calendar-preview";
import { useShallow } from "zustand/react/shallow";
import useStore from "@store/useStore";
import { EventDetailsProvider } from "@/hooks/eventDetailsContext";

interface Props {
  event: EventType;
  id: number;
}

const EditEventType: React.FC<Props> = ({ event }) => {
  const [day, setDay] = useState<Date | undefined>(undefined);
  const { setEvent } = useStore(useShallow((state) => state));

  useEffect(() => {
    if (event) setEvent(event);
  }, [event]);

  return (
    <EventDetailsProvider>
      <main className="flex h-screen bg-green-400">
        <SideNav event={event} day={day} setDay={setDay} />
        <section className="p-4 h-full w-full bg-gray-calendar-50 hidden md:flex items-center justify-center">
          <CalendarPreview day={day} setDay={setDay} />
        </section>
      </main>
    </EventDetailsProvider>
  );
};

export default EditEventType;
