import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  GripVertical,
  LockKeyhole,
  MoreVertical,
  MessageSquareText,
} from "lucide-react";
import Image from "next/image";
import React from "react";

const Communication = () => {
  return (
    <>
      <p className="font-medium text-xs text-gray-calendar-500">
        Send automatic communications for your events.
      </p>

      <h3 className="text-gray-calendar-900 text-[13px] font-extrabold mt-3">
        Basic notifications
      </h3>
      <div className="mt-3 grid grid-cols-1 divide-y divide-[#D0D5DD] border border-[#D0D5DD] rounded-[8px]">
        <div className="p-3 flex gap-3">
          <div className="w-4">
            <MessageSquareText width={16} />
          </div>
          <div>
            <p className="text-[13px] text-gray-calendar-600">
              Calendar Invitation
            </p>
            <p className="text-[11px] text-gray-calendar-600 mt-2">
              Immediately after booking
            </p>
          </div>
          <button className="ml-auto flex ">
            <MoreVertical height={16} />
          </button>
        </div>
        <div className="p-3 flex items-center gap-3">
          <MessageSquareText width={16} />
          <p className="text-[13px] text-gray-calendar-600">Email Reminders</p>
          <p className="ml-auto text-[9px] px-2 py-[2px] rounded-[2px] bg-[#E4E7EC] font-extrabold">
            OFF
          </p>
          <button className="flex">
            <MoreVertical height={16} />
          </button>
        </div>
        <div className="p-3 flex items-center gap-3">
          <MessageSquareText width={16} />
          <p className="text-[13px] text-gray-calendar-600">Text Reminders</p>
          <p className="ml-auto text-[9px] px-2 py-[2px] rounded-[2px] bg-[#E4E7EC] font-extrabold">
            OFF
          </p>
          <button className="flex">
            <MoreVertical height={16} />
          </button>
        </div>
        <div className="p-3 flex items-center gap-3">
          <MessageSquareText width={16} />
          <p className="text-[13px] text-gray-calendar-600">Email follow-up</p>
          <p className="ml-auto text-[9px] px-2 py-[2px] rounded-[2px] bg-[#E4E7EC] font-extrabold">
            OFF
          </p>
          <button className="flex">
            <MoreVertical height={16} />
          </button>
        </div>
      </div>

      <h3 className="text-gray-calendar-900 text-[13px] font-extrabold mt-5">
        Advanced notifications (workflows)
      </h3>
      <div className="bg-[#F4F3FF] p-3 flex gap-3 mt-2 border border-[#D0D5DD] rounded-[8px]">
        <LockKeyhole width={16} />
        <p className="text-xs text-gray-calendar-600">
          Only the owner of the event type can make changes to workflows
        </p>
      </div>
      <button className="h-[42px] text-center w-full border border-dashed rounded-[8px] text-xs mt-2">
        None
      </button>
      <div className="border-t border-gray-calendar-200 absolute bg-white w-full left-0 bottom-0">
        <div className="flex justify-end mx-4 my-[20px] gap-[18px]">
          <button className="font-semibold text-xs text-gray-calendar-700">
            Cancel
          </button>
          <Button className="rounded-full text-xs font-semibold">
            Save & Close
          </Button>
        </div>
      </div>
    </>
  );
};

export default Communication;
