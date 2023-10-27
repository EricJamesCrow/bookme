"use client";
import Image from "next/image";
import { useEffect, useState } from "react";

// shadcn
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
  } from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch" 
import { ScrollArea } from "@/components/ui/scroll-area"

// date-fns
import { format } from 'date-fns';
import { utcToZonedTime } from 'date-fns-tz';

// TODO: Make scroll area stay wherever selected item is
// TODO: Figure out if local time zone is fetched ahead of time or if PST is default
// TODO: error handling
// TODO: accessibility
// TODO: refactor

interface TimeZone {
    label: string;
    timeZone: string;
    time?: string;
    twentyFourHourTime?: string;
  }

interface ZonesData {
    [area: string]: TimeZone[];
}

const searchTimeZones = (zones: ZonesData, searchTerm: string): ZonesData => {
    if (!searchTerm) {
      return zones;
    }
  
    const lowercasedSearchTerm = searchTerm.toLowerCase();
  
    // Filter zones based on the search term
    return Object.entries(zones).reduce((acc: ZonesData, [area, timeZones]) => {
      const matchedTimeZones = timeZones.filter((zone) =>
        zone.label.toLowerCase().includes(lowercasedSearchTerm)
      );
  
      if (matchedTimeZones.length > 0) {
        acc[area] = matchedTimeZones;
      }
  
      return acc;
    }, {});
  };
  
const getTimeForTimeZone = (timeZone: string): { time: string, twentyFourHour: string } => {
    const now = new Date();
    const zonedTime = utcToZonedTime(now, timeZone);
    return {
        time: format(zonedTime, 'h:mm a'),          // Returns time in '3:27 pm' format
        twentyFourHour: format(zonedTime, 'HH:mm')    // Returns time in '15:27' format
    };
};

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

const areas: { [area: string]: TimeZone[] } = {
    'US/CANADA': [
        { label: 'Pacific Time - US & Canada', timeZone: "America/Los_Angeles" },
        { label: "Mountain Time - US & Canada", timeZone: "America/Denver" },
        { label: "Central Time - US & Canada", timeZone: "America/Chicago" },
        { label: "Eastern Time - US & Canada", timeZone: "America/New_York" },
        { label: "Alaska Time", timeZone: "America/Anchorage" },
        { label: "Arizona Time", timeZone: "America/Phoenix" }, // Using Phoenix for Arizona Time
        { label: "Yukon Time", timeZone: "America/Whitehorse" }, // Using Whitehorse for Yukon Time
        { label: "Newfoundland Time", timeZone: "America/St_Johns" }, // Using St. Johns for Newfoundland Time
        { label: "Hawaii Time", timeZone: "Pacific/Honolulu" },
    ].map(zone => {
        const times = getTimeForTimeZone(zone.timeZone);
        return {
            ...zone,
            time: times.time,
            twentyFourHourTime: times.twentyFourHour
        };
    }),
    'AMERICA': [
        { label: "Adak Time", timeZone: "America/Adak" },
        { label: "Buenos Aires Time", timeZone: "America/Argentina/Buenos_Aires" },
        { label: "Asuncion Time", timeZone: "America/Asuncion" },
        { label: "Bogota, Jamaica, Lima Time", timeZone: "America/Bogota" }, // Note: This is a combined label for multiple cities sharing the same time zone.
        { label: "Campo Grande Time", timeZone: "America/Campo_Grande" },
        { label: "Caracas Time", timeZone: "America/Caracas" },
        { label: "Godthab Time", timeZone: "America/Godthab" },
        { label: "Atlantic Time", timeZone: "America/Halifax" }, // Assuming Halifax for Atlantic Time
        { label: "Saskatchewan", timeZone: "America/Regina" }, // Using Regina for Saskatchewan. This label combines multiple areas. 
        { label: "Guatemala", timeZone: "America/Regina" },
        { label: "Costa Rica Time", timeZone: "America/Regina" },
        { label: "Havana Time", timeZone: "America/Havana" },
        { label: "Mazatlan Time", timeZone: "America/Mazatlan" },
        { label: "Mexico City Time", timeZone: "America/Mexico_City" },
        { label: "Montevideo Time", timeZone: "America/Montevideo" },
        { label: "Miquelon Time", timeZone: "America/Miquelon" },
        { label: "Noronha Time", timeZone: "America/Noronha" },
        { label: "Santiago Time", timeZone: "America/Santiago" },
        { label: "Santa Isabel Time", timeZone: "America/Santa_Isabel" },
        { label: "Atlantic Standard Time", timeZone: "America/Puerto_Rico" }, // Using Puerto Rico as a representative for AST
        { label: "Brasilia Time", timeZone: "America/Sao_Paulo" }, // Using Sao Paulo for Brasilia Time
    ].map(zone => {
        const times = getTimeForTimeZone(zone.timeZone);
        return {
            ...zone,
            time: times.time,
            twentyFourHourTime: times.twentyFourHour
        };
    }),
    'AFRICA': [
            { label: "Cairo Time", timeZone: "Africa/Cairo" },
            { label: "Central Africa Time", timeZone: "Africa/Harare" }, // Using Harare as a representative city for Central Africa Time
            { label: "West Africa Time", timeZone: "Africa/Lagos" }, // Using Lagos as a representative city for West Africa Time
            { label: "Windhoek Time", timeZone: "Africa/Windhoek" },
        ].map(zone => {
            const times = getTimeForTimeZone(zone.timeZone);
            return {
                ...zone,
                time: times.time,
                twentyFourHourTime: times.twentyFourHour
            };
        }),
    'ASIA': [
            { label: "Jordan Time", timeZone: "Asia/Amman" },
            { label: "Baghdad, East Africa Time", timeZone: "Asia/Baghdad" },
            { label: "Baku Time", timeZone: "Asia/Baku" },
            { label: "Lebanon Time", timeZone: "Asia/Beirut" },
            { label: "Syria Time", timeZone: "Asia/Damascus" },
            { label: "Dhaka Time", timeZone: "Asia/Dhaka" },
            { label: "Dubai Time", timeZone: "Asia/Dubai" },
            { label: "Gaza Time", timeZone: "Asia/Gaza" },
            { label: "Irkutsk Time", timeZone: "Asia/Irkutsk" },
            { label: "Indochina Time", timeZone: "Asia/Bangkok" }, // Using Bangkok as a representative city for Indochina Time
            { label: "Israel Time", timeZone: "Asia/Jerusalem" },
            { label: "Kabul Time", timeZone: "Asia/Kabul" },
            { label: "Majuro Time", timeZone: "Pacific/Majuro" },
            { label: "Pakistan, Maldives Time", timeZone: "Asia/Karachi" }, // Using Karachi for Pakistan
            { label: "Kathmandu Time", timeZone: "Asia/Kathmandu" },
            { label: "India, Sri Lanka Time", timeZone: "Asia/Kolkata" }, // Using Kolkata for India Time
            { label: "Krasnoyarsk Time", timeZone: "Asia/Krasnoyarsk" },
            { label: "Omsk Time", timeZone: "Asia/Omsk" },
            { label: "Rangoon Time", timeZone: "Asia/Yangon" },
            { label: "China, Singapore, Perth Time", timeZone: "Asia/Shanghai" }, // Using Shanghai for China Time
            { label: "Tehran Time", timeZone: "Asia/Tehran" },
            { label: "Japan, Korea Time", timeZone: "Asia/Tokyo" }, // Using Tokyo for Japan Time
            { label: "Vladivostok Time", timeZone: "Asia/Vladivostok" },
            { label: "Yakutsk Time", timeZone: "Asia/Yakutsk" },
            { label: "Yekaterinburg Time", timeZone: "Asia/Yekaterinburg" },
            { label: "Yerevan Time", timeZone: "Asia/Yerevan" },
        ].map(zone => {
            const times = getTimeForTimeZone(zone.timeZone);
            return {
                ...zone,
                time: times.time,
                twentyFourHourTime: times.twentyFourHour
            };
        }),
    'ATLANTIC': [
            { label: "Azores Time", timeZone: "Atlantic/Azores" },
            { label: "Cape Verde Time", timeZone: "Atlantic/Cape_Verde" }
        ].map(zone => {
            const times = getTimeForTimeZone(zone.timeZone);
            return {
                ...zone,
                time: times.time,
                twentyFourHourTime: times.twentyFourHour
            };
        }),
    'AUSTRALIA': [
            { label: "Adelaide Time", timeZone: "Australia/Adelaide" },
            { label: "Brisbane Time", timeZone: "Australia/Brisbane" },
            { label: "Darwin Time", timeZone: "Australia/Darwin" },
            { label: "Eucla Time", timeZone: "Australia/Eucla" },
            { label: "Lord Howe Time", timeZone: "Australia/Lord_Howe" },
            { label: "Perth Time", timeZone: "Australia/Perth" },
            { label: "Sydney, Melbourne Time", timeZone: "Australia/Sydney" }
        ].map(zone => {
            const times = getTimeForTimeZone(zone.timeZone);
            return {
                ...zone,
                time: times.time,
                twentyFourHourTime: times.twentyFourHour
            };
        }),
    'UTC': [
            { label: "UTC Time", timeZone: "Etc/UTC" }
        ].map(zone => {
            const times = getTimeForTimeZone(zone.timeZone);
            return {
                ...zone,
                time: times.time,
                twentyFourHourTime: times.twentyFourHour
            };
        }),
    'EUROPE': [
            { label: "Central European Time", timeZone: "Europe/Berlin" }, 
            { label: "Eastern European Time", timeZone: "Europe/Athens" }, 
            { label: "UK, Ireland, Lisbon Time", timeZone: "Europe/London" },
            { label: "Minsk Time", timeZone: "Europe/Minsk" },
            { label: "Moscow Time", timeZone: "Europe/Moscow" },
            { label: "Turkey Time", timeZone: "Europe/Istanbul" },
        ].map(zone => {
            const times = getTimeForTimeZone(zone.timeZone);
            return {
                ...zone,
                time: times.time,
                twentyFourHourTime: times.twentyFourHour
            };
        }),
    'PACIFIC': [
            { label: "Pacific/Apia", timeZone: "Pacific/Apia" },
            { label: "Auckland Time", timeZone: "Pacific/Auckland" },
            { label: "Pacific/Chatham", timeZone: "Pacific/Chatham" },
            { label: "Pacific/Easter", timeZone: "Pacific/Easter" },
            { label: "Pacific/Fiji", timeZone: "Pacific/Fiji" },
            { label: "Pacific/Gambier", timeZone: "Pacific/Gambier" },
            { label: "Pacific/Kiritimati", timeZone: "Pacific/Kiritimati" },
            { label: "Pacific/Majuro", timeZone: "Pacific/Majuro" },
            { label: "Pacific/Marquesas", timeZone: "Pacific/Marquesas" },
            { label: "Pacific/Norfolk", timeZone: "Pacific/Norfolk" },
            { label: "Pacific/Noumea", timeZone: "Pacific/Noumea" },
            { label: "Pacific/Pago Pago", timeZone: "Pacific/Pago_Pago" },
            { label: "Pacific/Pitcairn", timeZone: "Pacific/Pitcairn" },
            { label: "Pacific/Tarawa", timeZone: "Pacific/Tarawa" },
            { label: "Pacific/Tongatapu", timeZone: "Pacific/Tongatapu" }
        ].map(zone => {
            const times = getTimeForTimeZone(zone.timeZone);
            return {
                ...zone,
                time: times.time,
                twentyFourHourTime: times.twentyFourHour
            };
        }),
};


const TimezoneSelect: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [open, setOpen] = useState<boolean>(false);
    const [is24HourFormat, setIs24HourFormat] = useState<boolean>(false);
    const [zonesData, setZonesData] = useState<ZonesData>(areas);
    const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const matchingZone = findTimeZone(userTimeZone);

    const [selectedTimeZone, setSelectedTimeZone] = useState(matchingZone);

    const zonesToDisplay: ZonesData = searchTimeZones(zonesData, searchTerm);
    

    useEffect(() => {
        setSearchTerm('');
    }, [open]);

    useEffect(() => {
        // ChatGPT
        const updateTimes = () => {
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
        };
        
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
        <Popover open={open} onOpenChange={setOpen}>
        <div>
            <label className="block text-gray-800 text-md font-bold">Time zone</label>
            <PopoverTrigger className="min-w-[340px] p-1 px-2 flex items-center gap-2 cursor-pointer rounded-3xl hover:bg-gray-200">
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
            <PopoverContent className="w-[340px]">
                <Input
                className="h-10 text-xs text-black"
                placeholder="Search..."
                onChange={(e) => setSearchTerm(e.target.value)}
                />
                <div className="mt-4 mb-2 flex justify-between">
                    <label className="block text-gray-800 text-md font-bold">Time zone</label>
                    <div className="text-xs text-gray-calendar-500 flex gap-2 items-center cursor-pointer rounded-3xl">
                        <label>am/pm</label>
                        <Switch
                        checked={is24HourFormat}
                        onCheckedChange={() => setIs24HourFormat(!is24HourFormat)}
                        />
                        <label>24h</label>
                    </div>
                </div>
                <ScrollArea className="h-56 -mx-4">
                {Object.entries(zonesToDisplay).map(([area, zones]) => (
                <div key={area}>
                    <h4 className="ml-4 my-2 text-sm font-bold text-gray-calendar-900">{area}</h4>
                    {zones.map(zone => (
                    <button
                    onClick={() => {
                        setSelectedTimeZone({ timeZone: zone.timeZone, label: zone.label })
                        setOpen(false)}}
                        key={zone.label}
                        className={`p-2 px-4 w-full flex justify-between text-xs text-gray-calendar-700 ${selectedTimeZone.label === zone.label ? 'bg-primary text-white' : 'hover:bg-primary-50'}`}
                    >
                        <p>{zone.label}</p>
                        {!is24HourFormat && <p>{zone.time}</p>}
                        {is24HourFormat && <p>{zone.twentyFourHourTime}</p>}
                    </button>
                    ))}
                </div>
                ))}
                </ScrollArea>
            </PopoverContent>
        </div>
        </Popover>
    )
}

export default TimezoneSelect;