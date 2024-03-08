"use client";
import { ReactElement, createElement, useEffect, useState } from "react";
import Image from "next/image";

// components
import CalendarPreview from "@/components/hub/event-types/edit-event-type/calendar-preview";
import EventTypeSummary from "./event-type-summary";
import EventDetails from "./event-details";

// types
import { EventType } from "@/lib/types/event-type";
import { User } from "@prisma/client";
import SchedulingSettings from "./SchedulingSettings";
import ActiveEventType from "./ActiveEventType";
import BookingPage from "./BookingPage";
import Communication from "./Communication";

interface Props {
  event: EventType;
  user: User;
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

const SideNav: React.FC<Props> = ({ event, user, day, setDay }) => {
  const [showPreview, setShowPreview] = useState(false);
  const [showEventDetails, setShowEventDetails] = useState(false);

  const [activeType, setActiveType] = useState<ActiveType>();

  const ActiveEventChild = ({ e }: { e: EditEventTypes | undefined }) => {
    switch (e) {
      case EditEventTypes.eventDetails:
        return (
          <EventDetails
            showPreview={showPreview}
            setShowPreview={setShowPreview}
            showEventDetails={showEventDetails}
            setShowEventDetails={setShowEventDetails}
          />
        );
      case EditEventTypes.hostAndInvitees:
        return null;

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

  return (
    <aside className="bg-white h-full w-full md:min-w-[330px] md:max-w-[365px] border-r border-gray-calendar-200">
      {!showEventDetails && (
        <EventTypeSummary
          event={event}
          user={user}
          showPreview={showPreview}
          setShowPreview={setShowPreview}
          showEventDetails={showEventDetails}
          setShowEventDetails={setShowEventDetails}
          onChangeEditType={(e: ActiveType) => setActiveType(e)}
        />
      )}

      {showEventDetails && (
        <ActiveEventType
          showPreview={showPreview}
          setShowPreview={setShowPreview}
          showEventDetails={showEventDetails}
          setShowEventDetails={setShowEventDetails}
          name={activeType?.title ?? ""}
        >
          <ActiveEventChild e={activeType?.type} />
        </ActiveEventType>
      )}

      {showPreview && (
        <section className="py-4 flex justify-center md:hidden relative">
          <CalendarPreview
            className="max-w-[390px]"
            event={event}
            user={user}
            day={day}
            setDay={setDay}
          />
        </section>
      )}
    </aside>
  );
};

export default SideNav;
