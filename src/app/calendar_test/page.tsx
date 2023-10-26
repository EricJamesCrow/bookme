"use client";
import { useState } from "react";
import { type NextPage } from "next";
import Image from "next/image";

// components
import { Calendar } from "@/components/ui/calendar"
import TimezoneSelect from "@/components/timezone-select";


const CalendarTest: NextPage = () =>  {
    const [date, setDate] = useState<Date | undefined>(undefined)
    return (
        <div className="my-4 w-full flex flex-col items-center sm:px-6">
            <div className="w-full sm:max-w-[680px] lg:max-w-[876px] min-h-[693px] flex flex-col lg:flex-row sm:rounded-xl sm:border border-gray-200 bg-white sm:shadow-md">
                <div className="relative lg:w-45/100 sm:min-w-[390px] pb-4 px-4 sm:pt-4 lg:p-8">
                    <button className="absolute lg:static border border-gray-calendar-300 transition hover:bg-primary-50 rounded-full h-10 w-10 flex items-center justify-center">
                        <Image
                        src="/arrow-back.svg"
                        alt="Go back"
                        width={24}
                        height={24}
                        />
                    </button>
                    <section className="lg:ml-1 lg:h-full">
                        <div className="flex flex-col items-center lg:items-start mt-2 lg:mt-6">
                            <h2 className="text-gray-calendar-500 font-semibold">John Doe</h2>
                            <h3 className="mt-1 font-bold text-2xl text-gray-calendar-800">30 Minute Meeting</h3>
                        </div>
                        <div className="w-[70%] mx-auto sm:w-full flex flex-col items-start sm:items-center lg:items-start">
                            <div className="flex justify-center flex-col sm:items-start sm:flex-row lg:flex-col gap-4 lg:gap-2 mt-4 lg:mt-8">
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

                            <p className="sm:text-center mt-4 lg:mt-8 text-gray-calendar-600 text-sm lg:text-start">Book Twice for 1 hour</p>
                        </div>
                        <div className="h-full hidden lg:flex">
                            <button className="text-primary font-medium text-xs mt-20 hover:underline">Cookie Settings</button>
                        </div>
                    </section>
                </div>
                <div className="lg:w-55/100 border-t lg:border-t-0 lg:border-l border-gray-200 p-4 sm:flex sm:flex-col sm:items-center lg:items-start">
                    <div className="sm:flex sm:flex-col sm:items-start">
                        <h2 className="hidden sm:block  font-bold text-gray-800 text-xl ml-4 mt-3">Select a Date & Time</h2>
                        <h2 className="sm:hidden w-full text-center font-bold text-gray-800 text-xl">Select a Day</h2>
                        <section className="sm:mt-4 flex flex-col sm:w-full">
                            <Calendar
                            className="transform scale-75 sm:scale-100"
                            mode="single"
                            selected={date}
                            onSelect={setDate}
                            />
                            <div className="sm:mt-8">
                                <TimezoneSelect />
                                <div className="my-4 block lg:hidden">
                                    <button className="text-primary font-medium text-xs hover:underline">Cookie Settings</button>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default CalendarTest;