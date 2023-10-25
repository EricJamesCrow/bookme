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
        <div className="my-4 w-full flex flex-col items-center px-6">
            <div className={`w-full max-w-[680px] lg:max-w-[876px] min-h-[693px] flex flex-col lg:flex-row rounded-xl border border-gray-200 bg-white shadow-md`}>
                <div className="lg:w-45/100 min-w-[390px] p-4 lg:p-8">
                    <button className="border border-gray-calendar-300 transition hover:bg-primary-50 rounded-full h-10 w-10 flex items-center justify-center">
                        <Image
                        src="/arrow-back.svg"
                        alt="Go back"
                        width={24}
                        height={24}
                        />
                    </button>
                    <section className="lg:ml-1 lg:h-full">
                        <div className="flex flex-col items-center lg:items-start lg:mt-6">
                            <h2 className="text-gray-calendar-500 font-semibold">John Doe</h2>
                            <h3 className="mt-1 font-bold text-2xl text-gray-calendar-800">30 Minute Meeting</h3>
                        </div>
                        <div className="flex justify-center lg:flex-col gap-4 lg:gap-2 mt-4 lg:mt-8">
                            <div className="flex gap-2">
                                <Image
                                    src="/clock.svg"
                                    alt="Clock image"
                                    width={20}
                                    height={20}
                                />
                                <span className="text-gray-calendar-500 font-semibold">30 min</span>
                            </div>
                            <div className="flex items-center lg:items-start gap-2">
                                <Image
                                    src="/video.svg"
                                    alt="Video image"
                                    width={20}
                                    height={20}
                                />
                                <span className="text-gray-calendar-500 font-semibold leading-tight">Web Conferencing details provided upon Confirmation</span>
                            </div>
                        </div>

                        <p className="text-center mt-4 lg:mt-8 text-gray-calendar-600 text-sm lg:text-start">Book Twice for 1 hour</p>
                        <div className="h-full hidden lg:block">
                            <button className="text-primary font-medium text-xs mt-24 hover:underline">Cookie Settings</button>
                        </div>
                    </section>
                </div>
                <div className="lg:w-55/100 border-t lg:border-t-none lg:border-l border-gray-200 p-4 flex flex-col items-center lg:items-start">
                    <div className="flex flex-col items-start lg:items-center w-full">
                        <h2 className="font-bold text-gray-800 text-xl ml-5 mt-3">Select a Date & Time</h2>
                        <section className="mt-4 flex justify-center w-full">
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
        </div>
    )
}

export default CalendarPage;