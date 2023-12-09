// utils
import { getTimeForTimeZone } from "../utils/timezone-utils";

// types
import { TimeZone } from "@/lib/types/timezone-types";

export const TimeZoneData: { [area: string]: TimeZone[] } = {
    'US/CANADA': [
        { label: 'Pacific Time - US & Canada', timeZone: "America/Los_Angeles" },
        { label: "Mountain Time - US & Canada", timeZone: "America/Denver" },
        { label: "Central Time - US & Canada", timeZone: "America/Chicago" },
        { label: "Eastern Time - US & Canada", timeZone: "America/New_York" },
        { label: "Alaska Time", timeZone: "America/Anchorage" },
        { label: "Arizona Time", timeZone: "America/Phoenix" }, 
        { label: "Yukon Time", timeZone: "America/Whitehorse" }, 
        { label: "Newfoundland Time", timeZone: "America/St_Johns" }, 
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
        { label: "Bogota, Jamaica, Lima Time", timeZone: "America/Bogota" }, 
        { label: "Campo Grande Time", timeZone: "America/Campo_Grande" },
        { label: "Caracas Time", timeZone: "America/Caracas" },
        { label: "Godthab Time", timeZone: "America/Godthab" },
        { label: "Atlantic Time", timeZone: "America/Halifax" }, 
        { label: "Saskatchewan", timeZone: "America/Regina" }, 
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
        { label: "Atlantic Standard Time", timeZone: "America/Puerto_Rico" }, 
        { label: "Brasilia Time", timeZone: "America/Sao_Paulo" }, 
    ].map(zone => {
        const times = getTimeForTimeZone(zone.timeZone);
        return {
            ...zone,
            time: times.time,
            twentyFourHourTime: times.twentyFourHour
        };
    }),
    'AFRICA': [
            { label: "Cairo Time", timeZone: "Africa/Cairo" }, // Doesn't work
            { label: "Central Africa Time", timeZone: "Africa/Harare" }, // Doesn't work
            { label: "West Africa Time", timeZone: "Africa/Lagos" }, // Doesn't work
            { label: "Windhoek Time", timeZone: "Africa/Windhoek" }, // Doesn't work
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
            { label: "Indochina Time", timeZone: "Asia/Bangkok" }, 
            { label: "Israel Time", timeZone: "Asia/Jerusalem" },
            { label: "Kabul Time", timeZone: "Asia/Kabul" },
            { label: "Majuro Time", timeZone: "Pacific/Majuro" }, // Doesn't work
            { label: "Pakistan, Maldives Time", timeZone: "Asia/Karachi" }, 
            { label: "Kathmandu Time", timeZone: "Asia/Kathmandu" },
            { label: "India, Sri Lanka Time", timeZone: "Asia/Kolkata" }, 
            { label: "Krasnoyarsk Time", timeZone: "Asia/Krasnoyarsk" },
            { label: "Omsk Time", timeZone: "Asia/Omsk" },
            { label: "Rangoon Time", timeZone: "Asia/Yangon" },
            { label: "China, Singapore, Perth Time", timeZone: "Asia/Shanghai" }, 
            { label: "Tehran Time", timeZone: "Asia/Tehran" },
            { label: "Japan, Korea Time", timeZone: "Asia/Tokyo" }, // Doesn't work
            { label: "Vladivostok Time", timeZone: "Asia/Vladivostok" }, // Doesn't work
            { label: "Yakutsk Time", timeZone: "Asia/Yakutsk" }, // Doesn't work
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
            { label: "Adelaide Time", timeZone: "Australia/Adelaide" }, // doesn't work
            { label: "Brisbane Time", timeZone: "Australia/Brisbane" }, // doesn't work
            { label: "Darwin Time", timeZone: "Australia/Darwin" }, // doesn't work
            { label: "Eucla Time", timeZone: "Australia/Eucla" },
            { label: "Lord Howe Time", timeZone: "Australia/Lord_Howe" }, // doesn't work
            { label: "Perth Time", timeZone: "Australia/Perth" },
            { label: "Sydney, Melbourne Time", timeZone: "Australia/Sydney" } // doesn't work
        ].map(zone => {
            const times = getTimeForTimeZone(zone.timeZone);
            return {
                ...zone,
                time: times.time,
                twentyFourHourTime: times.twentyFourHour
            };
        }),
    'UTC': [
            { label: "UTC Time", timeZone: "UTC" }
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
            { label: "Pacific/Apia", timeZone: "Pacific/Apia" }, // doesn't work
            { label: "Auckland Time", timeZone: "Pacific/Auckland" }, // doesn't work
            { label: "Pacific/Chatham", timeZone: "Pacific/Chatham" }, // doesn't work
            { label: "Pacific/Easter", timeZone: "Pacific/Easter" },
            { label: "Pacific/Fiji", timeZone: "Pacific/Fiji" }, // doesn't work
            { label: "Pacific/Gambier", timeZone: "Pacific/Gambier" },
            { label: "Pacific/Kiritimati", timeZone: "Pacific/Kiritimati" }, // doesn't work
            { label: "Pacific/Majuro", timeZone: "Pacific/Majuro" }, // doesn't work
            { label: "Pacific/Marquesas", timeZone: "Pacific/Marquesas" },
            { label: "Pacific/Norfolk", timeZone: "Pacific/Norfolk" }, // doesn't work
            { label: "Pacific/Noumea", timeZone: "Pacific/Noumea" }, // doesn't work
            { label: "Pacific/Pago Pago", timeZone: "Pacific/Pago_Pago" }, // doesn't work
            { label: "Pacific/Pitcairn", timeZone: "Pacific/Pitcairn" },
            { label: "Pacific/Tarawa", timeZone: "Pacific/Tarawa" }, // doesn't work
            { label: "Pacific/Tongatapu", timeZone: "Pacific/Tongatapu" } // doesn't work
        ].map(zone => {
            const times = getTimeForTimeZone(zone.timeZone);
            return {
                ...zone,
                time: times.time,
                twentyFourHourTime: times.twentyFourHour
            };
        }),
};

// export const timeZoneMap = new Map();

// Object.values(TimeZoneData).forEach(area => {
//   area.forEach(zone => {
//     timeZoneMap.set(zone.timeZone, zone);
//   });
// });