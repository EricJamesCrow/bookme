"use client";
import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { DayPicker } from "react-day-picker"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({
  className,
  classNames,
  showOutsideDays = false,
  ...props
}: CalendarProps) {
  const currentDate = new Date();
  return (
    <DayPicker
      ISOWeek
      fromDate={currentDate}
      toDate={new Date(2023, 11, 31)}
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
        caption_label: "text-xs sm:text-base font-normal text-gray-calendar-700",
        nav: "space-x-1 flex items-center",
        nav_button: cn(
          buttonVariants({ variant: "ghost" }),
          "h-6 w-6 sm:h-8 sm:w-8 p-0 bg-primary-50 hover:bg-primary-100 rounded-full disabled:bg-transparent"
        ),
        nav_button_previous: "absolute left-16 sm:left-24",
        nav_button_next: "absolute right-16 sm:right-24",
        table: "w-full border-collapse",
        head_row: "flex space-x-3 sm:space-x-4",
        head_cell:
          "text-muted-foreground rounded-md w-8 sm:w-12 font-normal text-[8px] sm:text-xs text-gray-calendar-900",
        row: "flex w-full mt-1.5 sm:mt-2 space-x-3 sm:space-x-4",
        cell: "h-8 w-8 sm:h-12 sm:w-12 text-center text-[8px] sm:text-sm p-0 relative first:[&:has([aria-selected])]:rounded-full last:[&:has([aria-selected])]:rounded-full focus-within:relative focus-within:z-20",
        day: cn(
          buttonVariants({ variant: "ghost" }),
          "text-[10.5px] sm:text-sm mt-1.5 sm:mt-2 bg-primary-50 h-8 w-8 sm:h-12 sm:w-12 p-0 font-bold rounded-full aria-selected:bg-primary aria-selected:text-white text-primary hover:text-primary hover:bg-primary-100"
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
        IconLeft: ({ ...props }) => <ChevronLeft className="h-3 w-3 sm:h-4 sm:w-4 text-primary" />,
        IconRight: ({ ...props }) => <ChevronRight  className="h-3 w-3 sm:h-4 sm:w-4 text-primary" />,
      }}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

export { Calendar }
