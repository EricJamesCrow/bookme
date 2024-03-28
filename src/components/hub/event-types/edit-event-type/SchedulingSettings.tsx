import * as Accordion from "@radix-ui/react-accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Radio from "@/components/ui/radio";
import { DayPicker, DateRange } from "react-day-picker";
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
import { addDays, format } from "date-fns";
import "react-day-picker/src/style.css";

const minsArr = [0, 5, 10, 15, 30, 45, 60, 90, 120, 150, 180];
export const convertMinsToDays = (val: number) => {
  return val / (24 * 60);
};

export const convertSecsToDays = (val: number) => {
  return val / (24 * 60 * 60);
};

export const convertDaysToMins = (val: number) => {
  return val * (24 * 60);
};

export const convertDaysToSecs = (val: number) => {
  return val * (24 * 60 * 60);
};

export const formatMinsToString = (val: number) => {
  const hours = Math.floor(val / 60);
  const mins = val - hours * 60;
  return val === 0
    ? "0 min"
    : `${hours > 0 ? `${hours} hr${hours > 1 ? "s" : ""}` : ""} ${
        mins > 0 ? `${mins} min` : ""
      }`;
};

const formatMinBooking = (val: number) => {
  if (val < 3600) {
    return { value: val / 60, type: "minutes" };
  } else if (val < 86400) {
    if (val % 3600 === 0) {
      return { value: val / 3600, type: "hours" };
    } else {
      return { value: val / 60, type: "minutes" };
    }
  } else {
    if (val % 86400 === 0) {
      return { value: val / (3600 * 24), type: "days" };
    } else {
      return { value: val / 3600, type: "hours" };
    }
  }
};

const convertMinBookingToSecs = (obj: { type: string; value: number }) => {
  const { value, type } = obj;
  if (type === "minutes") return value * 60;
  else if (type === "hours") return value * 3600;
  else if (type === "days") return value * 86400;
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
        // @ts-ignore
        lock_timezone: event?.lock_timezone ? "locked" : "unlocked",
        timeZone: event?.timeZone || "",
        spot_step: event?.spot_step,
      },
    });

  const [movingType, setMovingType] = useState(
    event?.period_type === "available_moving" ? "available_moving" : "moving"
  );

  const pastMonth = new Date(2024, 2, 19);
  const defaultSelected: DateRange = {
    from: event?.periodStartDate ?? pastMonth,
    to: event?.periodEndDate ?? addDays(pastMonth, 4),
  };
  const [range, setRange] = useState<DateRange | undefined>(defaultSelected);
  const [show, setShow] = useState(false);

  const [minBooking, setMinBooking] = useState({ value: 0, type: "days" });

  useEffect(() => {
    setMinBooking(formatMinBooking(event?.minimumBookingNotice ?? 0));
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
    setRange({
      from: event?.periodStartDate ?? pastMonth,
      to: event?.periodEndDate ?? addDays(pastMonth, 4),
    });
  }, [event]);

  const defaultValues = {
    title: event?.title,
    slug: event?.slug,
    // locations: event?.locations,
    duration: event?.duration,
    availabilityId: event?.availabilityId,
    userId: event?.userId,
  };

  const [loading, setLoading] = useState(false);
  const onSubmit: SubmitHandler<TEventTypesSchema> = async (dt) => {
    const values = {
      ...defaultValues,
      ...dt,
      maximumBookingNotice: convertDaysToMins(dt.maximumBookingNotice ?? 0),
      minimumBookingNotice: convertMinBookingToSecs(minBooking),
      period_type:
        dt.period_type === "fixed" || dt.period_type === "unlimited"
          ? dt.period_type
          : movingType,
      periodStartDate: range?.from,
      periodEndDate: range?.to,
      daily_events_limit: Number(dt.daily_events_limit),
      // @ts-ignore
      lock_timezone: dt.lock_timezone === "locked",
    };
    setLoading(true);
    const res = await fetch(`/api/event-types?id=${event?.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      console.error("Internal Server Error.");
    } else {
      setEvent(data);
      console.log("Event Type Updated Successfully.");
    }
  };
  // console.log(watch());

  return (
    <form
      onClick={() => setShow(false)}
      onSubmit={handleSubmit(onSubmit)}
      autoComplete="off"
    >
      <style>{`
  .Selectable .DayPicker-Day--selected:not(.DayPicker-Day--start):not(.DayPicker-Day--end):not(.DayPicker-Day--outside) {
    background-color: #f0f8ff !important;
    color: red !important;
  }
  .Selectable .DayPicker-Day {
    border-radius: 0 !important;
  }
  .Selectable .DayPicker-Day--start {
    border-top-left-radius: 50% !important;
    border-bottom-left-radius: 50% !important;
  }
  .Selectable .DayPicker-Day--end {
    border-top-right-radius: 50% !important;
    border-bottom-right-radius: 50% !important;
  }
  .rdp {
    border: 1px solid #E4E7EC !important;
    border-radius: 10px !important;
    box-shadow: 2px 2px 6px #E4E7EC !important;
  }
`}</style>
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
          className={`flex items-center pr-2 gap-2 ${
            watch("period_type") === "fixed" && "mt-2"
          }`}
        >
          <div className="w-[160px]">
            <Radio
              {...register("period_type")}
              value="fixed"
              id="fixed"
              label="Within a date range"
            />
          </div>
          {watch("period_type") === "fixed" && (
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <div
                onClick={() => setShow(!show)}
                className="flex items-center justify-center cursor-pointer h-[40px] rounded-md border transition duration-200 ease-in-out  border-calendar-gray-400 w-[170px]"
              >
                {format(
                  // @ts-ignore
                  typeof range?.from === "string"
                    ? new Date(range?.from)
                    : range?.from,
                  "d MMM"
                )}{" "}
                -
                {format(
                  //  @ts-ignore
                  typeof range?.to === "string"
                    ? new Date(range?.to)
                    : range?.to,
                  "d MMM"
                )}
              </div>
              {show && (
                <div className="absolute z-[99999] top-[40px] -right-1 bg-white">
                  <DayPicker
                    id="test"
                    mode="range"
                    defaultMonth={pastMonth}
                    selected={range}
                    onSelect={(e) => {
                      setRange(e);
                    }}
                    // numberOfMonths={2}
                  />
                </div>
              )}
            </div>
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
        {/* <div className="flex items-center gap-2">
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
        <hr className="my-3" /> */}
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
              <p className="text-[#7A5AF8]">
                {watch("beforeEventBuffer") || watch("afterEventBuffer")
                  ? `${
                      (watch("beforeEventBuffer") ?? 0) > 0
                        ? `${formatMinsToString(
                            watch("beforeEventBuffer") ?? 0
                          )} before, `
                        : ``
                    } ${
                      (watch("afterEventBuffer") ?? 0) > 0
                        ? `${formatMinsToString(
                            watch("afterEventBuffer") ?? 0
                          )} after`
                        : ``
                    }`
                  : "None"}
              </p>
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex items-center gap-2">
                <p className="w-[100px]">Before event:</p>
                <Select
                  // @ts-ignore
                  onValueChange={(e: Number) => {
                    setValue("beforeEventBuffer", Number(e));
                  }}
                  // @ts-ignore
                  defaultValue={getValues("beforeEventBuffer")?.toString() ?? 0}
                >
                  <SelectTrigger className="w-[140px]">
                    <SelectValue
                      // placeholder={formatMinsToString(15)}
                      className="font-medium text-gray-calendar-900"
                    />
                  </SelectTrigger>
                  <SelectContent className="font-[400] w-[140px]">
                    {minsArr.map((i, idx) => (
                      <SelectItem
                        key={idx}
                        value={i.toString()}
                        className="!p-1"
                      >
                        {formatMinsToString(i)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <p className="w-[100px]">After event:</p>
                <Select
                  // @ts-ignore
                  onValueChange={(e: Number) => {
                    setValue("afterEventBuffer", Number(e));
                  }}
                  // @ts-ignore
                  defaultValue={getValues("afterEventBuffer")?.toString() ?? 0}
                >
                  <SelectTrigger className="w-[140px]">
                    <SelectValue
                      // placeholder={formatMinsToString(0)}
                      className="font-medium text-gray-calendar-900"
                    />
                  </SelectTrigger>
                  <SelectContent className="font-[400] w-[140px]">
                    {minsArr.map((i, idx) => (
                      <SelectItem
                        key={idx}
                        value={i.toString()}
                        className="!p-1"
                      >
                        {formatMinsToString(i)}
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
              <p className="text-[#7A5AF8]">
                {(watch("minimumBookingNotice") ?? 0) > 0
                  ? `${minBooking?.value} ${minBooking?.type}`
                  : "Not Set"}
              </p>
            </AccordionTrigger>
            <AccordionContent>
              <p className="text-xs">Invitees can&apos;t schedule within...</p>
              <div className="flex items-center gap-2 mt-2">
                <Input
                  onChange={(e) =>
                    setMinBooking({
                      value: Number(e.target.value),
                      type: minBooking.type,
                    })
                  }
                  value={minBooking?.value}
                  className="text-center h-[40px] rounded-md border transition duration-200 ease-in-out focus:border-primary border-calendar-gray-400 focus-visible:ring-transparent max-w-[70px]"
                />
                <Select
                  value={minBooking.type}
                  onValueChange={(e) =>
                    setMinBooking({
                      value: minBooking.value,
                      type: e,
                    })
                  }
                >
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
              <p className="text-[#7A5AF8]">
                {watch("daily_events_limit") ?? 0 > 0
                  ? `${watch("daily_events_limit")} events`
                  : "Not set"}
              </p>
            </AccordionTrigger>
            <AccordionContent>
              <p className="text-xs">Invitees can&apos;t schedule within...</p>
              <div className="flex items-center gap-2 mt-2">
                <Input
                  {...register("daily_events_limit", {
                    onChange: (e) => {
                      setValue("daily_events_limit", e.target.value);
                    },
                  })}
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
              <p className="text-[#7A5AF8]">
                {/* @ts-ignore */}
                {watch("lock_timezone") === "locked"
                  ? "Locked"
                  : "Use Invitee's"}
              </p>
            </AccordionTrigger>
            <AccordionContent className="!gap-2 !pt-1">
              <Radio
                {...register("lock_timezone")}
                value="unlocked"
                id="unlocked"
                label="Automatically detect and show the times in my invitee's time zone"
              />
              <Radio
                {...register("lock_timezone")}
                value="locked"
                id="locked"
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
              <p className="text-[#7A5AF8]">
                {getValues("spot_step") ?? 0 > 0
                  ? `${getValues("spot_step")} mins`
                  : "None"}
              </p>
            </AccordionTrigger>
            <AccordionContent>
              <p className="text-xs">
                Show available start times in increments of...
              </p>
              <div className="gap-2 mt-2">
                <Select
                  // @ts-ignore
                  onValueChange={(e: Number) => {
                    setValue("spot_step", Number(e));
                  }}
                  // @ts-ignore
                  defaultValue={getValues("spot_step")?.toString() ?? 0}
                >
                  <SelectTrigger className="w-[80%]">
                    <SelectValue
                      // placeholder="hours"
                      className="font-medium text-gray-calendar-900"
                    />
                  </SelectTrigger>
                  <SelectContent className="font-[400] w-[140px]">
                    {Array.from({ length: 12 }).map((i, idx) => (
                      <SelectItem
                        key={idx}
                        value={(idx * 5).toString()}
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
          <Button
            isLoading={loading}
            className="rounded-full text-xs font-semibold"
          >
            Save & Close
          </Button>
        </div>
      </div>
    </form>
  );
};

export default SchedulingSettings;
