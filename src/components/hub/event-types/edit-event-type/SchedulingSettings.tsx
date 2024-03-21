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
import React, { useEffect, useState } from "react";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  EventTypesSchema,
  TEventTypesSchema,
} from "@/lib/validators/event-types";
import { Form, FormField } from "@/components/ui/form";
import { PeriodType } from "@prisma/client";
import { useShallow } from "zustand/react/shallow";
import useStore from "@store/useStore";

export const convertMinsToDays = (val: number) => {
  return val / (24 * 60);
};

export const convertDaysToMins = (val: number) => {
  return val * (24 * 60);
};

const SchedulingSettings = () => {
  const { event, setEvent } = useStore(useShallow((state) => state));
  // console.log("ev", event);

  const { handleSubmit, formState, getValues, watch, register, setValue } =
    useForm<TEventTypesSchema>({
      // resolver: zodResolver(EventTypesSchema),
      defaultValues: {
        period_type: event?.period_type as PeriodType,
        maximumBookingNotice: convertMinsToDays(
          event?.maximumBookingNotice ?? 0
        ),
        periodEndDate: new Date(
          event?.periodEndDate ?? ""
        ) as unknown as string,
        periodStartDate: new Date(
          event?.periodStartDate ?? ""
        ) as unknown as string,
        afterEventBuffer: event?.afterEventBuffer,
        beforeEventBuffer: event?.beforeEventBuffer,
        minimumBookingNotice: event?.minimumBookingNotice,
        daily_events_limit: event?.daily_events_limit || 0,
        lock_timezone: event?.lock_timezone || false,
        timeZone: event?.timeZone || "",
        spot_step: event?.spot_step,
      },
    });

  const [movingType, setMovingType] = useState(
    event?.period_type === "available_moving" ? "available_moving" : "moving"
  );
  useEffect(() => {
    setValue(
      "period_type",
      (event?.period_type === "moving" ||
      event?.period_type === "available_moving"
        ? "moving"
        : event?.period_type) ?? "moving"
    );
    setMovingType(
      event?.period_type === "available_moving" ? "available_moving" : "moving"
    );
  }, [event?.period_type]);

  const defaultValues = {
    title: event?.title,
    slug: event?.slug,
    // locations: event?.locations,
    duration: event?.duration,
    availabilityId: event?.availabilityId,
    userId: event?.userId,
  };

  const onSubmit: SubmitHandler<TEventTypesSchema> = async (dt) => {
    const values = {
      ...defaultValues,
      ...dt,
      maximumBookingNotice: convertDaysToMins(dt.maximumBookingNotice ?? 0),
      period_type:
        dt.period_type === "fixed" || dt.period_type === "unlimited"
          ? dt.period_type
          : movingType,
    };

    const res = await fetch(`/api/event-types?id=${event?.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });
    const data = await res.json();

    if (!res.ok) {
      console.error("Internal Server Error.");
    } else {
      setEvent(data);
      console.log("Event Type Updated Successfully.");
    }
  };
  console.log(watch());

  return (
    // <Form {...form}>
    <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
      <h3 className="text-gray-calendar-900 text-[15px] leading-5 font-extrabold">
        Event Name
      </h3>
      <p className="font-medium text-xs mt-2 text-gray-calendar-500">
        Invitees can schedule...
      </p>
      <div className="mt-3 flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <Radio {...register("period_type")} value="moving" id="moving" />
          <Input
            {...register("maximumBookingNotice", {
              onChange: (e) => {
                setValue("maximumBookingNotice", e.target.value);
              },
            })}
            className="text-center h-[40px] rounded-md border transition duration-200 ease-in-out focus:border-primary border-calendar-gray-400 focus-visible:ring-transparent max-w-[50px]"
          />
          <Select
            onValueChange={(e: PeriodType) => {
              setMovingType(e);
              setValue("period_type", "moving");
            }}
            defaultValue={movingType}
            // value={movingType}
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue
                placeholder="calendar day"
                className="font-medium text-gray-calendar-900"
              />
            </SelectTrigger>
            <SelectContent className="font-[400] w-[140px]">
              <SelectItem value="moving" className="!p-1">
                <p>calendar day</p>
                <p className="text-xs mt-2 font-thin text-gray-calendar-500 leading-[170%]">
                  Counts every day on the calendar including days you are
                  unavailable
                </p>
              </SelectItem>
              <SelectItem value="available_moving" className="!p-1">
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
        <div
          className={`flex items-center pr-2 gap-4 ${
            watch("period_type") === "fixed" && "mt-2"
          }`}
        >
          <Radio
            {...register("period_type")}
            value="fixed"
            id="fixed"
            label="Within a date range"
          />
          {watch("period_type") === "fixed" && (
            <Input
              {...register("maximumBookingNotice", {
                onChange: (e) => {
                  setValue("maximumBookingNotice", e.target.value);
                },
              })}
              className="text-center h-[40px] rounded-md border transition duration-200 ease-in-out focus:border-primary border-calendar-gray-400 focus-visible:ring-transparent w-max"
            />
          )}
        </div>
        <Radio
          {...register("period_type")}
          value="unlimited"
          id="unlimited"
          label="Indefinitely into the future"
        />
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
    </form>
    // </Form>
  );
};

export default SchedulingSettings;
