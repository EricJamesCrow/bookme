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