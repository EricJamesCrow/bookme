/** @format */

import Image from "next/image";
import Link from "next/link";

// components
import AppointmentDetails from "@/components/hub/event-types/edit-event-type/calendar-preview/appointment-details";
import ScheduleSelector from "@/components/hub/event-types/edit-event-type/calendar-preview/schedule-selector";
import MobileTimeSelector from "@/components/hub/event-types/edit-event-type/calendar-preview/mobile-time-selector";

// types
// import { EventType } from "@/lib/types/event-type";
import { EventType } from "@prisma/client";

import { cn } from "@/lib/utils";
import useStore from "@store/useStore";
import { useShallow } from "zustand/react/shallow";

interface Props {
  // event: EventType;
  // user: User;
  day: Date | undefined;
  setDay: React.Dispatch<React.SetStateAction<Date | undefined>>;
  className?: string;
}

const CalendarPreview: React.FC<Props> = ({
  // event,
  day,
  setDay,
  className,
}) => {
  const { event, user } = useStore(useShallow((state) => state));
  return (
    <div
      className={cn(
        `w-full lg:overflow-clip transition-all max-w-[680px] ${
          day ? "xl:max-w-[1121px]" : "xl:max-w-[876px]"
        } min-h-[580px] rounded-xl border border-gray-200 shadow-md bg-white`,
        className,
      )}
    >
      <div className="p-4 flex justify-between items-center h-[42px] text-xs bg-black text-white rounded-tl-xl rounded-tr-xl">
        <p className="font-medium">
          This is a preview. To book an event, share the link with your
          invitees.
        </p>
        <Link
          className="flex gap-2 mx-2 hover:underline min-w-[103px]"
          target="_blank"
          href={`${process.env.NEXTAUTH_URL}/${user?.username}/${event?.slug}`}
        >
          <Image src="/export.svg" alt="Export Icon" width={12} height={12} />
          <span className="font-semibold whitespace-nowrap">
            View Live Page
          </span>
        </Link>
      </div>
      <div
        className={`flex flex-col xl:flex-row ${day ? "hidden lg:flex" : ""}`}
      >
        <AppointmentDetails />
        <ScheduleSelector day={day} setDay={setDay} />
      </div>
      <MobileTimeSelector day={day} setDay={setDay} />
    </div>
  );
};

export default CalendarPreview;
