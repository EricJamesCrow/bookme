"use client";
import { useState } from "react";
import { type NextPage } from "next";
import Image from "next/image";

// components
import { Calendar } from "@/components/ui/calendar"
import TimezoneSelect from "@/components/timezone-select";


const CalendarPage: NextPage = () =>  {
    const [date, setDate] = useState<Date | undefined>(undefined)
    return (
        <div className="mt-4 w-full flex flex-col items-center px-6">
            <div className={`w-full max-w-[876px] h-[693px] flex rounded-xl border border-gray-200 bg-white shadow-md`}>
                <div className="w-45/100 min-w-[390px] p-8">
                    <button className="border border-gray-calendar-300 transition hover:bg-primary-50 rounded-full h-10 w-10 flex items-center justify-center">
                        <Image
                        src="/arrow-back.svg"
                        alt="Go back"
                        width={24}
                        height={24}
                        />
                    </button>
                    <section className="ml-1 h-full">
                        <div className="mt-6">
                            <h2 className="text-gray-calendar-500 font-semibold">John Doe</h2>
                            <h3 className="mt-1 font-bold text-2xl text-gray-calendar-800">30 Minute Meeting</h3>
                        </div>
                        <div className="mt-8">
                            <div className="flex gap-2">
                                <Image
                                src="/clock.svg"
                                alt="Clock image"
                                width={20}
                                height={20}
                                />
                                <span className="text-gray-calendar-500 font-semibold">30 min</span>
                            </div>
                        </div>
                        <div className="mt-2">
                            <div className="flex items-start gap-2">
                                <Image
                                src="/video.svg"
                                alt="Video image"
                                width={20}
                                height={20}
                                />
                                <span className="text-gray-calendar-500 font-semibold leading-tight">Web Conferencing details provided upon
                                    Confirmation</span>
                            </div>
                        </div>
                        <p className="mt-8 text-gray-calendar-600 text-sm">Book Twice for 1 hour</p>
                        <div className="flex h-full">
                            <button className="text-primary font-medium text-xs mt-20 hover:underline">Cookie Settings</button>
                        </div>
                    </section>
                </div>
                <div className="w-55/100 border-l border-gray-200 p-4">
                    <h2 className="font-bold text-gray-800 text-xl ml-5 mt-3">Select a Date & Time</h2>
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