import Image from "next/image";
import { useRouter } from "next/navigation";

// components
import EditEventMenuItem from "@/components/hub/event-types/edit-event-type/edit-event-menu-item";

// icons
import ForwardSquareIcon from "@/components/icons/forward-square";
import LinkIcon from "@components/icons/link";
import SettingsIcon from "@components/icons/settings";

// shadcn
import { ScrollArea } from "@components/ui/scroll-area";

// types
// import { EventType } from "@/lib/types/event-type";
import { User, EventType } from "@prisma/client";
import { EditEventTypes } from "./sidenav";
import useStore from "@store/useStore";
import { useShallow } from "zustand/react/shallow";
import { useMemo } from "react";
import { convertMinsToDays } from "./SchedulingSettings";
import { format } from "date-fns";

interface Props {
  // event: EventType;
  // user: User;
  showPreview: boolean;
  setShowPreview: React.Dispatch<React.SetStateAction<boolean>>;
  showEventDetails: boolean;
  setShowEventDetails: React.Dispatch<React.SetStateAction<boolean>>;
  onChangeEditType: (e: any) => void;
}

const EventTypeSummary: React.FC<Props> = ({
  // event,
  // user,
  showPreview,
  setShowPreview,
  showEventDetails,
  setShowEventDetails,
  onChangeEditType,
}) => {
  const router = useRouter();
  const isOn = true;
  const { user, event } = useStore(useShallow((state) => state));

  const menuItems = useMemo(
    () => [
      {
        icon: "/sort.svg",
        title: "Event Details",
        subheading: `${event?.duration} min`,
        description: "Google Meet",
        type: EditEventTypes.eventDetails,
      },
      {
        icon: "/profile-2user.svg",
        title: "Host and invitees",
        subheading: `${user?.name} (you)`,
        description: "One-on-one event",
        type: EditEventTypes.hostAndInvitees,
      },
      {
        icon: "/calendar-black.svg",
        title: "Scheduling settings",
        subheading:
          event?.period_type === "unlimited"
            ? "Indefinitely"
            : event?.period_type === "fixed"
            ? `${format(
                new Date(event?.periodStartDate ?? ""),
                "d MMM"
              )} - ${format(
                new Date(event?.periodEndDate ?? "") ?? new Date(),
                "d MMM yyyy"
              )}`
            : `${convertMinsToDays(event?.maximumBookingNotice ?? 0)} rolling ${
                event?.period_type === "moving"
                  ? "calendar days"
                  : event?.period_type === "available_moving"
                  ? "weekdays"
                  : ""
              }`,
        description: "Mon, Tue , Wed , Thur , Fri , Sat , Sun",
        type: EditEventTypes.schedulingSettings,
      },
      {
        icon: "/card.svg",
        title: "Booking page options",
        subheading: "Asking for name, email , +1 question",
        description: "Bookme confirmation page",
        type: EditEventTypes.bookingPage,
      },
      {
        icon: "/messages.svg",
        title: "Communications",
        subheading: "BookMe invitations",
        description: "No reminders or workflows",
        type: EditEventTypes.communication,
      },
    ],
    [event]
  );
  return (
    <>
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
              className="underline text-[10px] text-gray-calendar-900"
            >
              Done
            </span>
          </button>
          <div className="flex items-center gap-4">
            {!isOn && (
              <div className="w-9 px-2 py-0.5 text-center rounded-sm bg-gray-calendar-200">
                <span className="tracking-[1.53px] text-[9px] text-gray-calendar-700 font-extrabold">
                  OFF
                </span>
              </div>
            )}
            <SettingsIcon color={"#101828"} />
            <LinkIcon width={"16"} height={"16"} color={"#101828"} />
            <button className="bg-primary rounded-full flex items-center gap-1.5 px-3 h-[27px]">
              <ForwardSquareIcon width={"14.2"} height={"16"} color={"#fff"} />
              <span className="text-[10px] font-bold text-white">Share</span>
            </button>
          </div>
        </div>
        <h3 className="font-bold text-lg">{event?.title}</h3>
        <div className="flex md:hidden gap-4">
          <button
            onClick={() => setShowPreview(false)}
            className={`h-7 pb-2 hover:border-b-2  ${
              !showPreview
                ? "border-b-2 cursor-default border-primary text-gray-calendar-900"
                : "border-gray-calendar-400 text-gray-calendar-400 hover:text-gray-calendar-900"
            }`}
          >
            Edit
          </button>
          <button
            onClick={() => setShowPreview(true)}
            className={`h-7 pb-2 hover:border-b-2 ${
              showPreview
                ? "border-b-2 cursor-default border-primary text-gray-calendar-900"
                : "border-gray-calendar-400 text-gray-calendar-400 hover:text-gray-calendar-900"
            }`}
          >
            Preview
          </button>
        </div>
      </div>
      <ScrollArea className={`${showPreview ? "hidden md:block" : ""}`}>
        {menuItems.map((i, idx) => (
          <EditEventMenuItem
            key={idx}
            icon={i.icon}
            title={i.title}
            subheading={i.subheading}
            description={i.description}
            onClick={() => {
              setShowEventDetails(!showEventDetails);
              onChangeEditType({ title: i.title, type: i.type });
            }}
          />
        ))}
      </ScrollArea>
    </>
  );
};

export default EventTypeSummary;
