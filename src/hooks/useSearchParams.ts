import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import { decodeTimeParams, updateURLParameter } from "@lib/utils/params-utils";

export const useDateFromSearchParams = () => {
    const searchParams = useSearchParams();
    const timeParams = searchParams.get('time');

    const [selectedTime, setSelectedTime] = useState<string | null>(decodeTimeParams(timeParams));

    // Synchronize selectedTime with URL
    useEffect(() => {
        const newUrl = new URL(window.location.href);
        updateURLParameter('time', selectedTime, newUrl);
    }, [selectedTime]);

    return { selectedTime, setSelectedTime };
};
