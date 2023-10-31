"use client";
import { useState } from "react";
import { type NextPage } from "next";

// components
import AppointmentInfo from "@/components/calendar/appointment-info";
import MobilePickTime from "@/components/calendar/mobile-pick-time";
import { Calendar } from "@/components/calendar/calendar"
import TimezoneSelect from "@/components/calendar/timezone-select";
import { ScrollArea } from "@/components/ui/scroll-area"
import TimeButtons from "@/components/calendar/time-buttons";

// utils
import { formatFullDate } from "@/lib/utils/calendar-utils";

const CalendarPage: NextPage = () =>  {
    const [date, setDate] = useState<Date | undefined>(undefined)
    const [showEventDetails, setShowEventDetails] = useState(true)
    return (
        <main className="my-4 w-full flex flex-col items-center sm:px-6">
            <div className={`transition-all duration-200 ease-in-out w-full sm:max-w-[680px] ${date ? 'hidden sm:flex md:max-w-[830px] lg:max-w-[1121px]' : 'lg:max-w-[876px]'} min-h-[693px] flex flex-col lg:flex-row sm:rounded-xl sm:border border-gray-200 bg-white sm:shadow-md`}>
                <AppointmentInfo />

                {/* SelectDateTime */}
                <div className={`w-full border-t lg:border-t-0 lg:border-l border-gray-200 p-4 flex flex-col items-center ${date ? 'sm:pr-0' : ''} lg:items-start`}>
                    <section className={`flex flex-col md:items-start ${date ? "sm:w-full" : ""}`}>
                        <header>
                            <h2 className="hidden sm:block  font-bold text-gray-800 text-xl ml-4 mt-3">Select a Date & Time</h2>
                            <h2 className="sm:hidden w-full text-center font-bold text-gray-800 my-2 text-xl">Select a Day</h2>
                        </header>
                        <div className="flex flex-row w-full">
                            <div>
                                <div className="sm:mt-4 flex justify-center w-full">
                                    <Calendar 
                                    mode="single"
                                    selected={date}
                                    onSelect={setDate}
                                    />
                                </div>
                                <div className="ml-3 mt-8">
                                    <TimezoneSelect />
                                    <footer className="my-4 block lg:hidden">
                                        <button className="text-primary font-medium text-xs hover:underline">Cookie Settings</button>
                                    </footer>
                                </div>
                            </div>
                            <section className={`${date ? 'hidden sm:block' : 'hidden'} w-full`}>
                                <header className="mt-8">
                                    <h3 className="ml-4 text-sm text-gray-calendar-900">{`${formatFullDate(date)}`}</h3>
                                </header>
                                <ScrollArea className="mt-4 p-4 w-full sm:h-[500px] lg:h-[555px]">
                                    <TimeButtons startHour={9} endHour={24} />
                                </ScrollArea>
                            </section>
                        </div>
                    </section>
                </div>

                {/* <div className={`w-full border-t lg:border-t-0 lg:border-l border-gray-200 p-4 flex flex-col items-center ${date ? 'sm:pr-0' : ''} lg:items-start`}>
                    <section className={`flex flex-col md:items-start ${date ? "sm:w-full" : ""}`}>
                        <header>
                            <h2 className="hidden sm:block  font-bold text-gray-800 text-xl ml-4 mt-3">Enter Details</h2>
                            <h2 className="sm:hidden w-full text-center font-bold text-gray-800 my-2 text-xl">Select a Day</h2>
                        </header>
                        <div className="flex flex-row w-full">
                            <div>
                                <div className="sm:mt-4 flex justify-center w-full">
                                    <Calendar 
                                    mode="single"
                                    selected={date}
                                    onSelect={setDate}
                                    />
                                </div>
                                <div className="ml-3 mt-8">
                                    <TimezoneSelect />
                                    <footer className="my-4 block lg:hidden">
                                        <button className="text-primary font-medium text-xs hover:underline">Cookie Settings</button>
                                    </footer>
                                </div>
                            </div>
                            <section className={`${date ? 'hidden sm:block' : 'hidden'} w-full`}>
                                <header className="mt-8">
                                    <h3 className="ml-4 text-sm text-gray-calendar-900">{`${formatFullDate(date)}`}</h3>
                                </header>
                                <ScrollArea className="mt-4 p-4 w-full sm:h-[500px] lg:h-[555px]">
                                    <TimeButtons startHour={9} endHour={24} />
                                </ScrollArea>
                            </section>
                        </div>
                    </section>
                </div> */}

            </div>
            
            <MobilePickTime date={date} setDate={setDate} />
        </main>
    )
}

export default CalendarPage;