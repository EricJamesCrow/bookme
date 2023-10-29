"use client";
import { useState } from "react";
import { type NextPage } from "next";
import Image from "next/image";

// components
import { Calendar } from "@/components/ui/calendar"
import TimezoneSelect from "@/components/timezone-select";
import { ScrollArea } from "@/components/ui/scroll-area"

const formatDate = (date: Date | undefined) => {
    if (!date) return "";
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return `${days[date.getDay()]}, ${months[date.getMonth()]} ${date.getDate()}`;
};

interface TimeButtonProps {
    time: string;
  }
  
const TimeButton: React.FC<TimeButtonProps> = ({ time }) => {
    return (
        <div className="w-full flex gap-2">
            <button className="mb-2 w-1/2 h-12 rounded-md text-primary font-bold border border-primary-200 hover:border-primary hover:border-2">
                {time}
            </button>
            <button className="w-1/2 h-12 rounded-md bg-primary text-white font-bold">
                Next
            </button>
        </div>
    )
};
  
interface TimeButtonsProps {
    startHour?: number;
    endHour?: number;
}
  
const TimeButtons: React.FC<TimeButtonsProps> = ({ startHour = 8, endHour = 17 }) => {
    const times: string[] = [];
    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const formattedTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        times.push(formattedTime);
      }
    }
  
    return (
      <div>
        {times.map(time => (
          <TimeButton key={time} time={time} />
        ))}
      </div>
    );
};


const CalendarPage: NextPage = () =>  {
    const [date, setDate] = useState<Date | undefined>(undefined)

    return (
        <main className="my-4 w-full flex flex-col items-center sm:px-6">
            <div className={`transition-all duration-200 ease-in-out w-full sm:max-w-[680px] ${date ? 'md:max-w-[830px] lg:max-w-[1121px]' : 'lg:max-w-[876px]'} min-h-[693px] flex flex-col lg:flex-row sm:rounded-xl sm:border border-gray-200 bg-white sm:shadow-md`}>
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
                <div className={`w-full border-t lg:border-t-0 lg:border-l border-gray-200 p-4 flex flex-col items-center ${date ? 'lg:pr-0' : ''} lg:items-start`}>
                    <section className={`flex flex-col md:items-start ${date ? "w-full" : ""}`}>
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
                            <section className={`${date ? 'block' : 'hidden'} w-full`}>
                                <header className="mt-8">
                                    <h3 className="ml-4 text-xs text-gray-calendar-900">{`${formatDate(date)}`}</h3>
                                </header>
                                <ScrollArea className="mt-4 p-4 w-full lg:h-[555px]">
                                    <TimeButtons startHour={9} endHour={24} />
                                </ScrollArea>
                            </section>
                        </div>
                    </section>
                </div>
            </div>
        </main>
    )
}

export default CalendarPage;