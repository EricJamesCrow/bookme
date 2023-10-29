"use client";
import { useState } from "react";
import { type NextPage } from "next";

// shadcn
import { Calendar } from "@/components/ui/calendar"

const TestCalendarPage: NextPage = () =>  {
    const [date, setDate] = useState<Date | undefined>(new Date())
    return (
        <div className="mt-4 flex w-full justify-center flex-shrink">
            <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            className="rounded-md border"
        />
      </div>
    )
};

export default TestCalendarPage;