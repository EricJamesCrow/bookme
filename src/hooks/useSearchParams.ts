import { useEffect, useState, useMemo } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

export const useDateFromSearchParams = () => {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const dayParams = searchParams.get('day');
    const monthParams = searchParams.get('month');
    const timeParams = searchParams.get('time');

    const decodeTimeParams = (params: string | null): string | null => {
        if (!params) return null;
        const decodedParams = decodeURIComponent(params);
        const match = decodedParams.match(/time=(.+)/);
        return match ? match[1] : null;
      };

    const [selectedTime, setSelectedTime] = useState<string | null>(decodeTimeParams(timeParams));

    useEffect(() => {
        const newUrl = new URL(window.location.href);
        const currentMonthParams = newUrl.searchParams.get('month');
        const currentDayParams = newUrl.searchParams.get('day');
        if(!currentMonthParams || !currentDayParams) return;
        if (selectedTime) {
            newUrl.searchParams.set('month', currentMonthParams); // Keep the original month parameter
            newUrl.searchParams.set('day', currentDayParams); // Keep the original day parameter
            newUrl.searchParams.set('time', selectedTime);
    
            window.history.replaceState({}, '', newUrl);
        } else {
            newUrl.searchParams.set('month', currentMonthParams); // Keep the original month parameter
            newUrl.searchParams.set('day', currentDayParams); // Keep the original day parameter
            newUrl.searchParams.delete('time');
    
            window.history.replaceState({}, '', newUrl);
        }
    }, [selectedTime])

    const parsedDay = useMemo(() => {
        if (dayParams) {
            const [year, month, day] = dayParams.split('-').map(Number);
            return new Date(year, month - 1, day); // month - 1 because JS months are 0-indexed
        }
        return undefined;
    }, [dayParams]);

    // State for the day
    const [day, setDay] = useState<Date | undefined>(parsedDay);

    // Synchronize state with URL parameters
    useEffect(() => {
        setDay(parsedDay);
    }, [parsedDay, dayParams])
    
    // Set the day state when the day changes.
    const handleDayChange = (newDay: Date | undefined) => {
        setDay(newDay);
    };
    
    // Use useEffect to handle URL updates when day state changes.
    useEffect(() => {
        const newUrl = new URL(window.location.href);
        const currentMonthParams = newUrl.searchParams.get('month');
        if(!currentMonthParams) return;
        if (day) {
            const year = day.getFullYear();
            const month = day.getMonth() + 1; // JavaScript months are 0-indexed
            const dayOfMonth = day.getDate();
            const monthString = month < 10 ? `0${month}` : `${month}`;
            const dayString = dayOfMonth < 10 ? `0${dayOfMonth}` : `${dayOfMonth}`;
        
            newUrl.searchParams.set('month', currentMonthParams); // Keep the original month parameter
            newUrl.searchParams.set('day', `${year}-${monthString}-${dayString}`);
    
            window.history.replaceState({}, '', newUrl);
        } else {
            newUrl.searchParams.set('month', currentMonthParams); // Keep the original month parameter
            newUrl.searchParams.delete('day');
    
            window.history.replaceState({}, '', newUrl);
        }
    }, [day, monthParams, pathname]);

    // Function to parse monthParams into a Date object
    const parseMonthParams = (params: string | null): Date => {
        if (params) {
            const [year, month] = params.split('-').map(Number);
            return new Date(year, month - 1, 1); // month - 1 because JS months are 0-indexed
        }
        return new Date(); // Defaults to current date
        };
    
    // State for the month
    const [month, setMonth] = useState<Date>(parseMonthParams(monthParams));
    
    useEffect(() => {
        setMonth(parseMonthParams(monthParams));
        }, [monthParams]);
    
    useEffect(() => {
        if (!monthParams) {
            const currentYear = month.getFullYear();
            const currentMonth = month.getMonth() + 1; // JavaScript months are 0-indexed
            const monthString = currentMonth < 10 ? `0${currentMonth}` : `${currentMonth}`;
            router.replace(`?month=${currentYear}-${monthString}`, { 
            scroll: false 
            });
        }
    }, []);
    
    const handleMonthChange = (newMonth: Date) => {
        setMonth(newMonth);
        };

    useEffect(() => {
        if (month) {
            const year = month.getFullYear();
            const monthIndex = month.getMonth() + 1; // JavaScript months are 0-indexed
            const monthString = monthIndex < 10 ? `0${monthIndex}` : `${monthIndex}`;
    
            const newUrl = new URL(window.location.href);
            const currentDayParams = newUrl.searchParams.get('day');
            newUrl.searchParams.set('month', `${year}-${monthString}`);
            
            if (currentDayParams) {
                newUrl.searchParams.set('day', currentDayParams);
            } else {
                newUrl.searchParams.delete('day');
            }
    
            window.history.replaceState({}, '', newUrl);
        }
    }, [month, dayParams]);

    return { 
        day, 
        handleDayChange, 
        month, 
        handleMonthChange,
        selectedTime,
        setSelectedTime
     };
}