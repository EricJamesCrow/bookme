import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";

import { parseDate, decodeTimeParams, updateURLParameter } from "@lib/utils/params-utils";

export const useDateFromSearchParams = () => {
    const searchParams = useSearchParams();
    const dayParams = searchParams.get('day');
    const timeParams = searchParams.get('time');

    const [selectedTime, setSelectedTime] = useState<string | null>(decodeTimeParams(timeParams));

    const [day, setDay] = useState<Date | undefined>(useMemo(() => parseDate(dayParams), [dayParams]));

    // Synchronize selectedTime with URL
    useEffect(() => {
        const newUrl = new URL(window.location.href);
        updateURLParameter('time', selectedTime, newUrl);
    }, [selectedTime]);

    // Synchronize day with URL
    useEffect(() => {
        const newUrl = new URL(window.location.href);
        const dayString = day ? day.toISOString().split('T')[0] : null;
        updateURLParameter('day', dayString, newUrl);
    }, [day]);

    return { day, setDay, selectedTime, setSelectedTime };
};
