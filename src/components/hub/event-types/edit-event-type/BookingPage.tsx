/** @format */

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GripVertical, LockKeyhole, MoreVertical } from "lucide-react";
import Image from "next/image";
import React from "react";

const BookingPage = () => {
  return (
    <>
      <div className="flex items-center gap-2">
        <h3 className="text-gray-calendar-900 text-[13px] font-extrabold">
          Event Link
        </h3>
        <Image
          src="/info-circle-gray-400.svg"
          alt="Info"
          width={16}
          height={16}
          priority={true}
        />
      </div>
      <p className="font-medium text-xs mt-2 text-gray-calendar-500">
        calendly.com/johndoe/
      </p>
      <Input
        // {...field}
        // disabled={form.formState.isSubmitting}
        value={"1hr"}
        className="h-[40px] rounded-md border transition duration-200 ease-in-out focus:border-primary border-calendar-gray-400 focus-visible:ring-transparent mt-2"
      />
      <p className="font-extrabold my-4">Booking form</p>
      <h3 className="text-gray-calendar-900 text-[13px] font-extrabold">
        Invitee questions
      </h3>
      <div className="mt-3 grid grid-cols-1 divide-y divide-[#D0D5DD] border border-[#D0D5DD] rounded-[8px]">
        <div className="p-3 flex items-center gap-3">
          <LockKeyhole width={16} />
          <p className="text-[13px] text-gray-calendar-600">Name , Email</p>
          <button className="ml-auto flex ">
            <MoreVertical height={16} />
          </button>
        </div>
        <div className="p-3 flex items-center gap-3">
          <LockKeyhole width={16} />
          <p className="text-[13px] text-gray-calendar-600">
            Allow invitees to add guests
          </p>
          <button className="ml-auto flex ">
            <MoreVertical height={16} />
          </button>
        </div>
        <div className="p-3 flex gap-3">
          <div className="w-4">
            <GripVertical width={16} />
          </div>
          <div>
            <p className="text-[13px] text-gray-calendar-600">
              <span className="text-[#7A5AF8]">Q1: </span>Please share anything
              that will help prepare for our meeting.
            </p>
            <p className="text-[11px] text-gray-calendar-600 mt-2">
              Multiple Lines
            </p>
          </div>
          <button className="ml-auto flex ">
            <MoreVertical height={16} />
          </button>
        </div>
      </div>
      <button className="text-[#7A5AF8] text-xs mt-2">
        + Add new question
      </button>
      <h3 className="text-gray-calendar-900 text-[13px] font-extrabold mt-3">
        Collect payment on form
      </h3>
      <button className="text-[#7A5AF8] text-xs mt-2">+ Collect Payment</button>
      <p className="font-extrabold my-4">Booking form</p>
      <div className="flex items-center gap-2">
        <h3 className="text-gray-calendar-900 text-[13px] font-extrabold">
          After booking
        </h3>
        <Image
          src="/info-circle-gray-400.svg"
          alt="Info"
          width={16}
          height={16}
          priority={true}
        />
      </div>
      <Input
        // {...field}
        // disabled={form.formState.isSubmitting}
        value={"1hr"}
        className="h-[40px] rounded-md border transition duration-200 ease-in-out focus:border-primary border-calendar-gray-400 focus-visible:ring-transparent mt-2"
      />
      <div className="flex items-center gap-2 mt-3">
        <h3 className="text-gray-calendar-900 text-[13px] font-extrabold">
          Links on confirmation page
        </h3>
        <Image
          src="/info-circle-gray-400.svg"
          alt="Info"
          width={16}
          height={16}
          priority={true}
        />
      </div>
      <div className="p-3 flex items-center gap-3 mt-2 border border-[#D0D5DD] rounded-[8px]">
        <LockKeyhole width={16} />
        <p className="text-[13px] text-gray-calendar-600">
          Schedule another event
        </p>
        <p className="ml-auto text-[9px] px-2 py-[2px] rounded-[2px] bg-[#E4E7EC] font-extrabold">
          OFF
        </p>
        <button className="flex">
          <MoreVertical height={16} />
        </button>
      </div>
      <button className="text-[#7A5AF8] text-xs mt-2">+ Add custom link</button>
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

export default BookingPage;
