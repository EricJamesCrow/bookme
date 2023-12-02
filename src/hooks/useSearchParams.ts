import { useEffect, useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export const useDateFromSearchParams = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const dayParams = searchParams.get('day');
    const monthParams = searchParams.get('month');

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

    const handleDayChange = (newDay: Date | undefined) => {
        if (newDay) {
          const year = newDay.getFullYear();
          const month = newDay.getMonth() + 1; // JavaScript months are 0-indexed
          const day = newDay.getDate();
          const monthString = month < 10 ? `0${month}` : `${month}`;
          const dayString = day < 10 ? `0${day}` : `${day}`;
      
          // Update the day state
          setDay(newDay);
      
          // Update the URL with the new day
          return router.push(`?month=${monthParams}&day=${year}-${monthString}-${dayString}`, { 
            scroll: false 
          });
        } 
        setDay(undefined);
    
        return router.push(`?month=${monthParams}`, { 
        scroll: false 
        }); 
      };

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
              router.push(`?month=${currentYear}-${monthString}`, { 
                scroll: false 
              });
            }
          }, []);
        
        const handleMonthChange = (newMonth: Date) => {
            console.log(newMonth);
            const year = newMonth.getFullYear();
            const month = newMonth.getMonth() + 1; // JavaScript months are 0-indexed
            const monthString = month < 10 ? `0${month}` : `${month}`;
        
            // Update the month state
            setMonth(newMonth);
              
            if(!dayParams) {
              return router.push(`?month=${year}-${monthString}`, { 
                  scroll: false 
              });
            }
            return router.push(`?month=${year}-${monthString}&day=${dayParams}`, {
              scroll: false
            });
          };

        // useEffect to update the URL whenever the month state changes
        useEffect(() => {
            if (month) {
                const year = month.getFullYear();
                const monthIndex = month.getMonth() + 1; // JavaScript months are 0-indexed
                const monthString = monthIndex < 10 ? `0${monthIndex}` : `${monthIndex}`;
        
                if(!dayParams) {
                    return router.push(`?month=${year}-${monthString}`, { 
                        scroll: false 
                    });
                  }
                  return router.push(`?month=${year}-${monthString}&day=${dayParams}`, {
                    scroll: false
                  });
            }
        }, [month, dayParams, router]);

    return { day, handleDayChange, month, handleMonthChange };
}