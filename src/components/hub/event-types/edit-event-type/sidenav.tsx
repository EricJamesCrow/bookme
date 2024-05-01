/** @format */

"use client";
import { ReactElement, createElement, useEffect, useState } from "react";
import Image from "next/image";

// components
import CalendarPreview from "@/components/hub/event-types/edit-event-type/calendar-preview";
import EventTypeSummary from "./event-type-summary";
import EventDetails from "./event-details";

// types
// import { EventType } from "@/lib/types/event-type";
import { EventType } from "@prisma/client";
import SchedulingSettings from "./SchedulingSettings";
import ActiveEventType from "./ActiveEventType";
import BookingPage from "./BookingPage";
import Communication from "./Communication";
import HostAndInvitees from "./HostAndInvitees";
import { useActiveEventDetails } from "@/hooks/eventDetailsContext";
import { usePathname } from "next/navigation";

interface Props {
  event: EventType;
  day: Date | undefined;
  setDay: React.Dispatch<React.SetStateAction<Date | undefined>>;
}

export enum EditEventTypes {
  eventDetails = "EVENT_DETAILS",
  hostAndInvitees = "HOST_AND_INVITEES",
  schedulingSettings = "SCHEDULING_SETTINGS",
  bookingPage = "BOOKING_PAGE",
  communication = "COMMUNICATIONS",
}

type ActiveType = { type: EditEventTypes; title: string };

const SideNav: React.FC<Props> = ({ event, day, setDay }) => {
  const pathname = usePathname();
  const url = pathname.split("/");

  const [showPreview, setShowPreview] = useState(false);

  const [activeType, setActiveType] = useState<ActiveType>();

  const ActiveEventChild = ({ e }: { e: EditEventTypes | undefined }) => {
    switch (e) {
      case EditEventTypes.eventDetails:
        return <EventDetails />;
      case EditEventTypes.hostAndInvitees:
        return <HostAndInvitees />;

      case EditEventTypes.schedulingSettings:
        return <SchedulingSettings />;

      case EditEventTypes.bookingPage:
        return <BookingPage />;

      case EditEventTypes.communication:
        return <Communication />;

      default:
        return null;
    }
  };
  const { isActiveDetails, onOpenActiveDetails } = useActiveEventDetails();
  useEffect(() => {
    if (url?.[3] === "create-new") {
      onOpenActiveDetails();
      setActiveType({
        type: EditEventTypes.eventDetails,
        title: "New Event Type",
      });
    }
  }, []);

  return (
    <aside className="bg-white h-full w-full md:min-w-[330px] md:max-w-[395px] border-r border-gray-calendar-200">
      {isActiveDetails ? (
        <ActiveEventType
          showPreview={showPreview}
          setShowPreview={setShowPreview}
          name={activeType?.title ?? ""}
        >
          <ActiveEventChild e={activeType?.type} />
        </ActiveEventType>
      ) : (
        <EventTypeSummary
          showPreview={showPreview}
          setShowPreview={setShowPreview}
          onChangeEditType={(e: ActiveType) => setActiveType(e)}
        />
      )}

      {showPreview && (
        <section className="py-4 flex justify-center md:hidden relative">
          <CalendarPreview
            className="max-w-[390px]"
            day={day}
            setDay={setDay}
          />
        </section>
      )}
    </aside>
  );
};

export default SideNav;
