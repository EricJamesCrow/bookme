"use client";
import { useState } from "react";
import { type NextPage } from "next";
import Image from "next/image";

// components
import { Calendar } from "@/components/calendar/calendar"
import TimezoneSelect from "@/components/calendar/timezone-select";
import { ScrollArea } from "@/components/ui/scroll-area"
import TimeButtons from "@/components/calendar/time-buttons";

// utils
import { formatFullDate, formatSimpleDate, getDay } from "@/lib/utils/calendar-utils";

const CalendarPage: NextPage = () =>  {
    const [date, setDate] = useState<Date | undefined>(undefined)
    const [next, setNext] = useState<boolean>(true)
    return (
        <main className="my-4 w-full flex flex-col items-center sm:px-6">
            <div className={`transition-all duration-200 ease-in-out w-full sm:max-w-[680px] ${date ? 'hidden sm:flex md:max-w-[830px] lg:max-w-[1121px]' : 'lg:max-w-[876px]'} min-h-[693px] flex flex-col lg:flex-row sm:rounded-xl sm:border border-gray-200 bg-white sm:shadow-md`}>
                <aside className="relative lg:w-45/100 sm:min-w-[390px] pb-4 px-4 sm:pt-4 lg:p-8">
                    <button aria-label="Go back" className="absolute lg:static border border-gray-calendar-300 transition hover:bg-primary-50 rounded-full h-10 w-10 flex items-center justify-center">
                        <Image
                        src="/arrow-back.svg"
                        alt="Go back"
                        width={24}
                        height={24}
                        />
                    </button>
                    <section className="lg:ml-1 lg:h-full">
                        <header className="flex flex-col items-center lg:items-start mt-2 lg:mt-6">
                            <h2 className="text-gray-calendar-500 font-semibold">John Doe</h2>
                            <h3 className="mt-1 font-bold text-2xl text-gray-calendar-800">30 Minute Meeting</h3>
                        </header>
                        <div className="w-[80%] mx-auto sm:w-full flex flex-col items-start sm:items-center lg:items-start">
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
                                <div className="flex items-start sm:items-center lg:items-start gap-2">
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
                        <footer className="h-full hidden lg:flex">
                            <button className="text-primary font-medium text-xs mt-20 hover:underline">Cookie Settings</button>
                        </footer>
                    </section>
                </aside>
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
            </div>
            
            {/* Mobile view for time picker */}
            <div className={`transition-all duration-200 ease-in-out w-full ${date ? 'block sm:hidden' : 'hidden'} flex flex-col border-gray-200 bg-white`}>
                <aside className="relative w-full pb-4 px-4">
                    <button aria-label="Go back" onClick={() => setDate(undefined)} className="absolute border border-gray-calendar-300 transition hover:bg-primary-50 rounded-full h-10 w-10 flex items-center justify-center">
                        <Image
                        src="/arrow-back.svg"
                        alt="Go back"
                        width={24}
                        height={24}
                        />
                    </button>
                    <section className="w-full flex flex-col items-center mt-2 gap-2">
                        <header className="text-center">
                            <h3 className="mt-1 font-bold text-xl  text-gray-calendar-800">{getDay(date)}</h3>
                            <h2 className="mt-1 text-gray-calendar-500 font-semibold">{formatSimpleDate(date)}</h2>
                        </header>
                        <TimezoneSelect topView={true}/>
                    </section>
                </aside>
                <div className={`w-full border-t border-gray-200 p-4 flex flex-col items-center ${date ? 'sm:pr-0' : ''}`}>
                    <section className={`flex flex-col ${date ? "w-full" : ""}`}>
                        <ScrollArea className="h-[50vh]">
                            <header className="text-center">
                                <h2 className="font-bold text-gray-800 text-xl mt-3">Select a Time</h2>
                                <h2 className="w-full text-center text-gray-800 my-2 text-sm">Duration: 30 min</h2>
                            </header>
                            <div className="p-4">
                                <TimeButtons startHour={9} endHour={24} />
                            </div>
                        </ScrollArea>
                        <div className="ml-3">
                                <footer className="mt-6">
                                    <button className="text-primary font-medium text-xs hover:underline">Cookie Settings</button>
                                </footer>
                            </div>
                    </section>
                </div>
            </div>
        </main>
    )
}

export default CalendarPage;