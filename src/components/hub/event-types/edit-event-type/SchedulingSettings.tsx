import * as Accordion from "@radix-ui/react-accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Radio from "@/components/ui/radio";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React from "react";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const SchedulingSettings = () => {
  return (
    <>
      <h3 className="text-gray-calendar-900 text-[15px] leading-5 font-extrabold">
        Event Name
      </h3>
      <p className="font-medium text-xs mt-2 text-gray-calendar-500">
        Invitees can schedule...
      </p>
      <div className="mt-3 flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <Radio id="name" name="1" />
          <Input
            // {...field}
            // disabled={form.formState.isSubmitting}
            value={20}
            className="text-center h-[40px] rounded-md border transition duration-200 ease-in-out focus:border-primary border-calendar-gray-400 focus-visible:ring-transparent max-w-[50px]"
          />
          <Select>
            <SelectTrigger className="w-[140px]">
              <SelectValue
                placeholder="calendar day"
                className="font-medium text-gray-calendar-900"
              />
            </SelectTrigger>
            <SelectContent className="font-[400] w-[140px]">
              <SelectItem value="calendar day" className="!p-1">
                <p>calendar day</p>
                <p className="text-xs mt-2 font-thin text-gray-calendar-500 leading-[170%]">
                  Counts every day on the calendar including days you are
                  unavailable
                </p>
              </SelectItem>
              <SelectItem value="weekdays" className="!p-1">
                <p>weekdays</p>
                <p className="text-xs mt-2 font-thin text-gray-calendar-500 leading-[170%]">
                  Counts every day on the calendar including days you are
                  unavailable
                </p>
              </SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs">into the future</p>
        </div>
        <Radio id="name1" name="1" label="Within a date range" />
        <Radio id="name2" name="1" label="Indefinitely into the future" />
      </div>

      <h3 className="mt-3 text-gray-calendar-900 text-[15px] leading-5 font-extrabold">
        Available Hours
      </h3>
      <p className="font-medium text-xs mt-2 text-gray-calendar-500">
        Set repeating times or date-specific overrides for the free time
        Calendly will offer on your calendar.
      </p>
      <hr className="my-3" />
      <div className="mt-3 flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <Radio id="name" name="1" />
          <Input
            // {...field}
            // disabled={form.formState.isSubmitting}
            value={60}
            className="text-center h-[40px] rounded-md border transition duration-200 ease-in-out focus:border-primary border-calendar-gray-400 focus-visible:ring-transparent max-w-[50px]"
          />
          <Select>
            <SelectTrigger className="w-[140px]">
              <SelectValue
                placeholder="calendar day"
                className="font-medium text-gray-calendar-900"
              />
            </SelectTrigger>
            <SelectContent className="font-[400] w-[140px]">
              <SelectItem value="calendar day" className="!p-1">
                <p>calendar day</p>
                <p className="text-xs mt-2 font-thin text-gray-calendar-500 leading-[170%]">
                  Counts every day on the calendar including days you are
                  unavailable
                </p>
              </SelectItem>
              <SelectItem value="weekdays" className="!p-1">
                <p>weekdays</p>
                <p className="text-xs mt-2 font-thin text-gray-calendar-500 leading-[170%]">
                  Counts every day on the calendar including days you are
                  unavailable
                </p>
              </SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs">into the future</p>
        </div>
        <Radio id="name1" name="1" label="Within a date range" />
        <Radio id="name2" name="1" label="Indefinitely into the future" />
        <hr className="my-3" />
        <p className="font-extrabold mb-2">Event limits</p>
        <Accordion.Root
          className="w-full rounded-md"
          type="single"
          // defaultValue="item-1"
          collapsible
        >
          <AccordionItem className="" value="buffer">
            <AccordionTrigger className="">
              <p className="font-extrabold">Buffer time</p>
              <p className="text-[#7A5AF8]">None</p>
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex items-center gap-2">
                <p className="w-[100px]">Before event:</p>
                <Select>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue
                      placeholder=""
                      className="font-medium text-gray-calendar-900"
                    />
                  </SelectTrigger>
                  <SelectContent className="font-[400] w-[140px]">
                    {Array.from({ length: 12 }).map((i, idx) => (
                      <SelectItem
                        key={idx}
                        value={`${idx * 5} mins`}
                        className="!p-1"
                      >
                        {idx * 5} mins
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <p className="w-[100px]">After event:</p>
                <Select>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue
                      placeholder=""
                      className="font-medium text-gray-calendar-900"
                    />
                  </SelectTrigger>
                  <SelectContent className="font-[400] w-[140px]">
                    {Array.from({ length: 12 }).map((i, idx) => (
                      <SelectItem
                        key={idx}
                        value={`${idx * 5} mins`}
                        className="!p-1"
                      >
                        {idx * 5} mins
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </AccordionContent>
          </AccordionItem>
          <p className="text-xs text-gray-calendar-500 mb4">
            Add time before or after booked Bookme events.
          </p>
          <AccordionItem className="!mt-4" value="minimum">
            <AccordionTrigger className="">
              <p className="font-extrabold">Minimum notice</p>
              <p className="text-[#7A5AF8]">4 hours</p>
            </AccordionTrigger>
            <AccordionContent>
              <p className="text-xs">Invitees can&apos;t schedule within...</p>
              <div className="flex items-center gap-2 mt-2">
                <Input
                  // {...field}
                  // disabled={form.formState.isSubmitting}
                  value={4}
                  className="text-center h-[40px] rounded-md border transition duration-200 ease-in-out focus:border-primary border-calendar-gray-400 focus-visible:ring-transparent max-w-[70px]"
                />
                <Select>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue
                      placeholder="hours"
                      className="font-medium text-gray-calendar-900"
                    />
                  </SelectTrigger>
                  <SelectContent className="font-[400] w-[140px]">
                    {["minutes", "hours", "days"].map((i, idx) => (
                      <SelectItem key={idx} value={i} className="!p-1">
                        {i}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs">into the future</p>
              </div>
            </AccordionContent>
          </AccordionItem>
          <p className="text-xs text-gray-calendar-500">
            Set the minimum amount of notice that is required.
          </p>
          <AccordionItem className="!mt-4" value="daily">
            <AccordionTrigger className="">
              <p className="font-extrabold">Daily limit</p>
              <p className="text-[#7A5AF8]">Not set</p>
            </AccordionTrigger>
            <AccordionContent>
              <p className="text-xs">Invitees can&apos;t schedule within...</p>
              <div className="flex items-center gap-2 mt-2">
                <Input
                  // {...field}
                  // disabled={form.formState.isSubmitting}
                  value={""}
                  className="text-center h-[40px] rounded-md border transition duration-200 ease-in-out focus:border-primary border-calendar-gray-400 focus-visible:ring-transparent max-w-[70px]"
                />

                <p className="text-xs">events max per day</p>
              </div>
            </AccordionContent>
          </AccordionItem>
          <p className="text-xs text-gray-calendar-500">
            Set the maximum events allowed per day.
          </p>
          <p className="font-extrabold mb-2 mt-4">Additional options</p>
          <AccordionItem className="!mt-4" value="timezone">
            <AccordionTrigger className="">
              <p className="font-extrabold">Time zone display</p>
              <p className="text-[#7A5AF8]">Use invitee&apos;s</p>
            </AccordionTrigger>
            <AccordionContent className="!gap-2 !pt-1">
              <Radio
                id="time_1"
                name="timezone"
                label="Automatically detect and show the times in my invitee's time zone"
              />
              <Radio
                id="time_2"
                name="timezone"
                label="Lock the timezone (best for in-person events)"
              />
            </AccordionContent>
          </AccordionItem>
          <p className="text-xs text-gray-calendar-500">
            Sets how timezone shows on your booking page.
          </p>
          <AccordionItem className="!mt-4" value="time_increment">
            <AccordionTrigger className="">
              <p className="font-extrabold">Start time increments</p>
              <p className="text-[#7A5AF8]">30 mins</p>
            </AccordionTrigger>
            <AccordionContent>
              <p className="text-xs">
                Show available start times in increments of...
              </p>
              <div className="gap-2 mt-2">
                <Select>
                  <SelectTrigger className="w-[80%]">
                    <SelectValue
                      placeholder="hours"
                      className="font-medium text-gray-calendar-900"
                    />
                  </SelectTrigger>
                  <SelectContent className="font-[400] w-[140px]">
                    {Array.from({ length: 12 }).map((i, idx) => (
                      <SelectItem
                        key={idx}
                        value={`${idx * 5} mins`}
                        className="!p-1"
                      >
                        {idx * 5} mins
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </AccordionContent>
          </AccordionItem>
          <p className="text-xs text-gray-calendar-500">
            Set the frequency of available time slots for invitees.
          </p>
        </Accordion.Root>
      </div>
      {/* footer */}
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

export default SchedulingSettings;
