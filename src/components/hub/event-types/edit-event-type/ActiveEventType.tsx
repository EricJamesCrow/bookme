/** @format */

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ReactNode } from "react";
import { useActiveEventDetails } from "@/hooks/eventDetailsContext";
import { usePathname } from "next/navigation";

interface Props {
  showPreview: boolean;
  setShowPreview: React.Dispatch<React.SetStateAction<boolean>>;
  children: ReactNode;
  name: string;
}

const ActiveEventType: React.FC<Props> = ({
  showPreview,
  setShowPreview,

  children,
  name,
}) => {
  const { onCloseActiveDetails } = useActiveEventDetails();
  const pathname = usePathname();
  const url = pathname.split("/");
  return (
    <section
      className={`flex flex-col justify-between ${
        showPreview ? "" : "h-screen relative"
      }`}
    >
      {/* <div> */}
      <div className="flex flex-col gap-4 p-4 pb-0 md:pb-4 border-b border-gray-calendar-200">
        <button className="flex items-center gap-1.5 cursor-pointer h-[27px]">
          <Image
            src="/arrow-left.svg"
            alt="Go back"
            width={12}
            height={12}
            priority={true}
          />
          <span
            onClick={onCloseActiveDetails}
            className="underline text-[10px] text-gray-calendar-900"
          >
            {url?.[3] === "create-new" ? "Cancel" : "Event Type Summary"}
          </span>
        </button>
        <h3 className="font-bold text-lg">{name}</h3>
        <div className="flex md:hidden gap-4">
          <button
            onClick={() => {
              setShowPreview(false);
              // setShowEventDetails(true);
            }}
            className={`h-7 pb-2 hover:border-b-2  ${
              !showPreview
                ? "border-b-2 cursor-default border-primary text-gray-calendar-900"
                : "border-gray-calendar-400 text-gray-calendar-400 hover:text-gray-calendar-900"
            }`}
          >
            Edit
          </button>
          <button
            onClick={() => {
              setShowPreview(true);
              // setShowEventDetails(false);
            }}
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
      <ScrollArea
        className={`h-full relative py-6 px-4 pb-[90px] ${
          showPreview ? "hidden" : "visible"
        }`}
      >
        {children}
      </ScrollArea>

      {/* <div className="border-t border-gray-calendar-200">
        <div className="flex justify-end mx-4 my-[26px] gap-[18px]">
          <button className="font-semibold text-xs text-gray-calendar-700">
            Cancel
          </button>
          <Button className="rounded-full text-xs font-semibold">
            Save & Close
          </Button>
        </div>
      </div> */}
    </section>
  );
};

export default ActiveEventType;
