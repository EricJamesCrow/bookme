"use client";
import { useState } from "react";
import { type NextPage } from "next";

// components
import { Calendar } from "@/components/ui/calendar"
import TimezoneSelect from "@/components/timezone-select";


const CalendarPage: NextPage = () =>  {
    const [date, setDate] = useState<Date | undefined>(undefined)
    return (
        <div className="mt-4 w-full flex flex-col items-center px-6">
            <div className={`w-full max-w-[876px] h-[693px] flex rounded-xl border border-gray-200 bg-white shadow-md`}>
                <div className="w-45/100 min-w-[390px]">
                    <div>content</div>
                </div>
                <div className="w-55/100 border-l border-gray-200 p-4">
                    <h2 className="font-bold text-gray-800 text-xl ml-5 mt-4">Select a Date & Time</h2>
                    <section className="mt-4">
                        <Calendar 
                        mode="single"
                        selected={date}
                        onSelect={setDate}
                        />
                    </section>
                    <TimezoneSelect />
                </div>
            </div>
        </div>
    )
}

export default CalendarPage;