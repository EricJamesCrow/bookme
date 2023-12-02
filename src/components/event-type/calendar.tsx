"use client";
import * as React from "react"
import { useRouter, useSearchParams } from 'next/navigation'
import { ChevronLeft, ChevronRight } from "lucide-react"
import { DayPicker } from "react-day-picker"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({
  className,
  classNames,
  showOutsideDays = false,
  fromDate,
  toDate,
  disabled,
  ...props
}: CalendarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const monthParams = searchParams.get('month');
  
  /**
   * Functions to parse monthParams into a Date object
   * @param params 
   * @returns 
   */
  // Function to parse monthParams into a Date object
  const parseMonthParams = (params: string | null): Date => {
    if (params) {
      const [year, month] = params.split('-').map(Number);
      return new Date(year, month - 1, 1); // month - 1 because JS months are 0-indexed
    }
    return new Date(); // Defaults to current date
  };

  // State for the month
  const [month, setMonth] = React.useState<Date>(parseMonthParams(monthParams));

  React.useEffect(() => {
    setMonth(parseMonthParams(monthParams));
  }, [monthParams]);

  React.useEffect(() => {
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
    const year = newMonth.getFullYear();
    const month = newMonth.getMonth() + 1; // JavaScript months are 0-indexed
    const monthString = month < 10 ? `0${month}` : `${month}`;

    // Update the month state
    setMonth(newMonth);

    // Update the URL with the new month
    router.push(`?month=${year}-${monthString}`, { 
      scroll: false 
    });
  };

  /**
   * Functions for setting the current month upon initial load
   */
  const isSelected = props.selected !== null && props.selected !== undefined;
  const currentDate = new Date();
  let date: Date;
  if (currentDate > (fromDate as Date)) {
    date = currentDate;
  } else {
    date = fromDate as Date;
  }

  return (
    <DayPicker
      ISOWeek
      month={month}
      onMonthChange={handleMonthChange}
      disabled={disabled}
      fromDate={date}
      toDate={toDate}
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      formatters={{
        formatWeekdayName: (name) => {
            return name.toString().slice(0, 3).toUpperCase();
        }
    }}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
        month: "space-y-7",
        caption: "flex justify-center pt-1 relative items-center",
        caption_label: "text-base font-normal text-gray-calendar-700",
        nav: "space-x-1 flex items-center",
        nav_button: cn(
          buttonVariants({ variant: "ghost" }),
          "h-8 w-8 p-0 bg-primary-50 hover:bg-primary-100 rounded-full disabled:bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        ),
        nav_button_previous: `absolute left-12 ${isSelected ? 'sm:left-16' : 'sm:left-24'}`,
        nav_button_next: `absolute right-12 ${isSelected ? 'sm:right-16' : 'sm:right-24'}`,
        table: "w-full border-collapse",
        head_row: `flex space-x-0.5 xs:space-x-1 ${isSelected ? 'sm:space-x-1' : 'sm:space-x-4'}`,
        head_cell:
          "text-muted-foreground rounded-md w-11 sm:w-12 font-normal text-xs text-gray-calendar-900",
        row: `flex w-full mt-2 space-x-0.5 xs:space-x-1 ${isSelected ? 'sm:space-x-1' : 'sm:space-x-4'}`, 
        cell: "w-11 h-11 sm:h-12 sm:w-12 text-center text-sm p-0 relative first:[&:has([aria-selected])]:rounded-full last:[&:has([aria-selected])]:rounded-full focus-within:relative focus-within:z-20",
        day: cn(
          buttonVariants({ variant: "ghost" }),
          "mt-2 bg-primary-50 h-11 w-11 sm:h-12 sm:w-12 p-0 font-bold rounded-full aria-selected:bg-primary aria-selected:text-white text-primary hover:text-primary hover:bg-primary-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        ),
        day_selected:
          "bg-primary text-white focus:bg-primary focus:text-white",
        day_today: "text-primary",
        day_outside: "text-gray-calendar-400",
        day_disabled: "text-gray-calendar-400 bg-transparent",
        day_range_middle:
          "aria-selected:bg-accent aria-selected:text-accent-foreground",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        IconLeft: ({ ...props }) => <ChevronLeft className="h-4 w-4 text-primary" />,
        IconRight: ({ ...props }) => <ChevronRight  className="h-4 w-4 text-primary" />,
      }}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

export { Calendar }
