"use client";
import Image from "next/image";
import { useEffect, useRef, useState, useMemo, useCallback, memo } from "react";

// store
import useCalendarStore from "@store/useCalendarStore";
import { useShallow } from 'zustand/react/shallow'

// shadcn
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
  } from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch" 
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"

// radix ui
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area"

// types
import { ZonesData } from "@/lib/types/timezone-types";

// utils
import { getTimeForTimeZone, searchTimeZones } from "@/lib/utils/timezone-utils";

// data 
import { TimeZoneData as areas } from "@/lib/data/timezone-data";

// TODO: Make scroll area stay wherever selected item is
// TODO: error handling
// TODO: accessibility

function findTimeZone(timeZoneToFind: string) {
    for (let area in areas) {
        for (let zone of areas[area]) {
            if (zone.timeZone === timeZoneToFind) {
                return zone;
            }
        }
    }

    return {
        timeZone: "America/Los_Angeles",
        label: 'Pacific Time - US & Canada'
    };
}

interface Props {
    mobileSelect?: boolean;
}

const TimezoneSelect: React.FC<Props> = memo(({ mobileSelect = false }) => {
    const ref = useRef<React.ElementRef<typeof ScrollAreaPrimitive.Root> | null>(null);
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [open, setOpen] = useState<boolean>(false);
    const [zonesData, setZonesData] = useState<ZonesData>(areas);
    const { 
        is24HourFormat, 
        setIs24HourFormat, 
        timeZone, 
        setTimeZone 
    } = useCalendarStore(useShallow(state => ({
        is24HourFormat: state.is24HourFormat,
        setIs24HourFormat: state.setIs24HourFormat,
        timeZone: state.timeZone,
        setTimeZone: state.setTimeZone
    })));
    const userTimeZone = timeZone;
    const matchingZone = findTimeZone(userTimeZone);

    const [selectedTimeZone, setSelectedTimeZone] = useState(matchingZone);

    const zonesToDisplay: ZonesData = useMemo(() => searchTimeZones(zonesData, searchTerm), [zonesData, searchTerm]);

    const toggleFormat = () => {
        setIs24HourFormat(!is24HourFormat);
    };

    useEffect(() => {
        setSearchTerm('');
        if (open) {
            // workaround for getting the scroll area's ref
            const timer = setTimeout(() => {
              if(ref.current) {
                  const selectedElement = ref.current.querySelector(`#${CSS.escape(selectedTimeZone.timeZone.replace(/\//g, "-"))}`);
                  
                  if (selectedElement) {
                      selectedElement.scrollIntoView({
                          behavior: 'auto', 
                          block: 'center',  
                      });
                  }
              }
            }, 0);
            
            return () => clearTimeout(timer);
          }
    }, [open]);

    useEffect(() => {
        setSelectedTimeZone(findTimeZone(timeZone));
    }, [timeZone]);

    const updateTimes = useCallback(() => {
        // Get updated times for all zones and update state
        const updatedZones = {...zonesData};
        Object.keys(updatedZones).forEach(key => {
            updatedZones[key] = updatedZones[key].map(zone => {
                const times = getTimeForTimeZone(zone.timeZone);
                return {
                    ...zone,
                    time: times.time,
                    twentyFourHourTime: times.twentyFourHour
                };
            });
        });
        setZonesData(updatedZones);
    }, [zonesData]);

    useEffect(() => {
        // Calculate milliseconds until the next minute
        const currentSeconds = new Date().getSeconds();
        const delayUntilNextMinute = (60 - currentSeconds) * 1000;

        // Update times at the start of the next minute
        const timeoutId = setTimeout(() => {
            updateTimes();

            // Set up an interval to update times every 60 seconds thereafter
            setInterval(updateTimes, 60000);
        }, delayUntilNextMinute);

        // Clean up on unmount
        return () => clearTimeout(timeoutId);
    }, []);  // Empty dependency array ensures effect runs once on mount/unmount

    return (
        <Popover open={open} onOpenChange={setOpen} > 
            <div>
                <label className="block text-gray-800 text-md font-bold">Time zone</label>
                <PopoverTrigger className="sm:min-w-[340px] p-1 px-2 flex items-center gap-2 cursor-pointer rounded-3xl focus:outline-none hover:bg-gray-200">
                    <Image
                    src="/global.svg"
                    alt="Global Icon"
                    width={16}
                    height={16}
                    />
                    <p className="text-sm text-gray-900 font-normal">
                    {selectedTimeZone.label} ({is24HourFormat ? getTimeForTimeZone(selectedTimeZone.timeZone).twentyFourHour : getTimeForTimeZone(selectedTimeZone.timeZone).time})
                    </p>
                    <Image
                    src="/gray-arrow-down.svg"
                    alt="Arrow Down Icon"
                    width={9}
                    height={9}
                    />
                </PopoverTrigger>
                <PopoverContent className={`w-[100vw] ${mobileSelect ? 'sm:hidden' : ''} h-[82vh] sm:w-[340px] sm:h-auto`} onOpenAutoFocus={(e) => e.preventDefault()}>
                    <Input
                    className="h-10 text-base sm:text-xs text-black"
                    placeholder="Search..."
                    onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <div className="mt-4 mb-2 flex justify-between">
                        <label className="block text-gray-800 text-md font-bold">Time zone</label>
                        <div className="text-xs text-gray-calendar-500 flex gap-2 items-center cursor-pointer rounded-3xl">
                            <label>am/pm</label>
                            <Switch
                            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            checked={is24HourFormat}
                            onCheckedChange={toggleFormat}
                            />
                            <label>24h</label>
                        </div>
                    </div>
                    <ScrollArea className="h-4/5 sm:h-56 -mx-4 pb-4 sm:pb-0" ref={ref}>
                        {Object.entries(zonesToDisplay).map(([area, zones]) => (
                        <div key={area}>
                            <h4 className="ml-4 my-2 text-sm font-bold text-gray-calendar-900">{area}</h4>
                            {zones.map(zone => (
                                <TimeZoneButton
                                key={zone.label}
                                zone={zone}
                                selectedTimeZone={selectedTimeZone}
                                setSelectedTimeZone={setSelectedTimeZone}
                                is24HourFormat={is24HourFormat}
                                setTimeZone={setTimeZone}
                                setOpen={setOpen}
                                />
                            ))}
                        </div>
                        ))}
                    </ScrollArea>
                    <Button onClick={() => setOpen(false)} className="sm:hidden w-full h-10 text-xs bg-white border text-primary border-primary rounded-3xl hover:bg-primary-50">Close</Button>
                </PopoverContent>
            </div>
        </Popover>
    )
});

interface TimeZoneButtonProps {
    zone: {
        timeZone: string;
        label: string;
        time?: string;
        twentyFourHourTime?: string;
    };
    selectedTimeZone: {
        timeZone: string;
        label: string;
    };
    setSelectedTimeZone: (zone: { timeZone: string; label: string; }) => void;
    is24HourFormat: boolean;
    setTimeZone: (timeZone: string) => void;
    setOpen: (open: boolean) => void;
}

const TimeZoneButton: React.FC<TimeZoneButtonProps> = memo(({ zone, selectedTimeZone, setSelectedTimeZone, is24HourFormat, setTimeZone, setOpen }) => {
    return (
        <button
        id={zone.timeZone.replace(/\//g, "-")}
        aria-label={`Set time zone to ${zone.label}`}
        onClick={() => {
            setSelectedTimeZone({ timeZone: zone.timeZone, label: zone.label })
            setTimeZone(zone.timeZone)
            setOpen(false)}}
            key={zone.label}
            className={`p-2 px-4 w-full flex justify-between text-xs text-gray-calendar-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${selectedTimeZone.label === zone.label ? 'bg-primary text-white' : 'hover:bg-primary-50'}`}
        >
            <p>{zone.label}</p>
            {!is24HourFormat && <p>{zone.time}</p>}
            {is24HourFormat && <p>{zone.twentyFourHourTime}</p>}
        </button>
    )
});

TimeZoneButton.displayName = 'TimeZoneButton';
TimezoneSelect.displayName = 'TimezoneSelect';

export default TimezoneSelect;