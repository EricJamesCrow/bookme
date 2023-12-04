import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";

// Utility function to decode time parameters
const decodeTimeParams = (params: string | null): string | null => {
    if (!params) return null;
    return decodeURIComponent(params);
};

// Utility function to update URL parameters
const updateURLParameter = (paramName: string, paramValue: string | null, url: URL) => {
    if (paramValue) {
        url.searchParams.set(paramName, paramValue);
    } else {
        url.searchParams.delete(paramName);
    }
    window.history.replaceState({}, '', url);
};

const parseDate = (dateStr: string | null, isMonth: boolean = false): Date | undefined => {
    if (!dateStr) return undefined;
    const parts = dateStr.split('-').map(Number);
    return isMonth ? new Date(parts[0], parts[1] - 1) : new Date(parts[0], parts[1] - 1, parts[2]);
};

export const useDateFromSearchParams = () => {
    const searchParams = useSearchParams();
    const dayParams = searchParams.get('day');
    const monthParams = searchParams.get('month');
    const timeParams = searchParams.get('time');

    const [selectedTime, setSelectedTime] = useState<string | null>(decodeTimeParams(timeParams));

    const [day, setDay] = useState<Date | undefined>(useMemo(() => parseDate(dayParams), [dayParams]));
    const [month, setMonth] = useState<Date>(() => parseDate(monthParams, true) || new Date());

    // Synchronize selectedTime with URL
    useEffect(() => {
        console.log(selectedTime)
        const newUrl = new URL(window.location.href);
        updateURLParameter('time', selectedTime, newUrl);
    }, [selectedTime]);

    // Synchronize day with URL
    useEffect(() => {
        const newUrl = new URL(window.location.href);
        const dayString = day ? day.toISOString().split('T')[0] : null;
        updateURLParameter('day', dayString, newUrl);
    }, [day]);

    // Synchronize month with URL
    useEffect(() => {
        const newUrl = new URL(window.location.href);
        const monthString = month ? `${month.getFullYear()}-${(month.getMonth() + 1).toString().padStart(2, '0')}` : null;
        updateURLParameter('month', monthString, newUrl);
    }, [month]);

    return { day, setDay, month, setMonth, selectedTime, setSelectedTime };
};
