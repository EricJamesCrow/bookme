import { useRouter, useSearchParams } from 'next/navigation'

// components
import { Skeleton } from "@/components/ui/skeleton"

interface Props {
    day: Date | undefined;
    showFinalizeAppointment: boolean;
}

const CalendarSkeleton: React.FC<Props> = ({ day, showFinalizeAppointment }) => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const backBtn = searchParams.get('back');
    return (
        <main className="my-4 w-full flex flex-col items-center sm:px-6">                                                                               
            <div className={`lg:overflow-clip transition-all duration-200 ease-in-out w-full sm:max-w-[680px] lg:max-w-[876px] min-h-[693px] flex flex-col lg:flex-row sm:rounded-xl sm:border border-gray-200 bg-white sm:shadow-md`}>
                {/* AppointmentDetails Skeleton */}
                <aside className="relative lg:w-45/100 sm:min-w-[390px] lg:max-w-[390px] pb-4 px-4 sm:pt-4 lg:p-8">
                    {(backBtn === "1" || showFinalizeAppointment) &&
                    <Skeleton className="w-10 h-10 rounded-full lg:mb-6" />
                    }
                    <div className={`flex flex-col h-full justify-between lg:ml-1 ${backBtn === "1" ? "-mt-8 lg:mt-0" : ""}`}>
                        <section>
                            <header className="flex flex-col items-center gap-1.5 mt-4 lg:mt-0 lg:items-start">
                                <Skeleton className="w-20 h-5" />
                                <Skeleton className="w-56 h-8" />
                            </header>
                            <div className="w-[80%] mx-auto sm:w-full flex flex-col items-start sm:items-center lg:items-start">
                                <div className="flex flex-wrap justify-center flex-col sm:items-start sm:flex-row lg:flex-col gap-3 mt-4 lg:mt-8">
                                    <div className="flex gap-2">
                                        <Skeleton className="w-5 h-5 rounded-full" />
                                        <Skeleton className="w-56 h-5" />
                                    </div>
                                    <div className="flex gap-2">
                                        <Skeleton className="w-5 h-5 rounded-full" />
                                        <Skeleton className="w-56 h-5" />
                                    </div>
                                </div>
                                <Skeleton className="mt-7 w-20 h-4" />
                            </div>
                        </section>
                        <footer className={`${(backBtn === "1" || showFinalizeAppointment) ? 'mb-16' : ''} -ml-1 hidden lg:block`}>
                            <Skeleton className="w-24 h-4" />
                        </footer>
                    </div>
                </aside>

                {/* Schedule Selector Skeleton */}
                <div className={`w-full border-t lg:border-t-0 lg:border-l border-gray-200 p-4 flex flex-col items-center ${day ? 'sm:pr-0' : ''} lg:items-start`}>
                    <section className={`flex flex-col md:items-start lg:w-full`}>
                        <header>
                            <Skeleton className="hidden sm:block w-[201px] h-[30px] ml-4 mt-3"/>
                            <Skeleton className="sm:hidden w-[160px] h-[30px]  my-2"></Skeleton>
                        </header>
                        <div className="flex flex-row w-full">
                            <div className="w-full">
                                <div className="sm:mt-4 flex justify-center items-center w-full mx-auto">
                                    <div className="space-y-4">
                                        <div className="flex items-center p-4 justify-center gap-6">
                                            {/* Left arrow button skeleton */}
                                            <Skeleton className="w-8 h-8 rounded-full" />
                                            {/* Month display skeleton */}
                                            <Skeleton className="w-32 h-6 mx-2" />
                                            {/* Right arrow button skeleton */}
                                            <Skeleton className="w-8 h-8 rounded-full" />
                                        </div>
                                        <div className="grid grid-cols-7 gap-3.5">
                                            {Array.from({ length: 7 }).map((_, index) => (
                                                <Skeleton key={index} className="h-[18px] w-[36px] rounded-md mx-auto" />
                                            ))}
                                        </div>
                                        <div className="grid grid-cols-7 gap-x-4 gap-y-2">
                                            {Array.from({ length: 35 }).map((_, index) => (
                                                <Skeleton key={index} className="h-11 w-11 sm:h-12 sm:w-12 rounded-full" />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className="ml-3 mt-8">
                                    <Skeleton className="w-[71px] h-5" />
                                    <Skeleton className="mt-3 p-1 px-2 w-72 h-5 rounded-3xl"/>
                                    <footer className="my-4 block lg:hidden">
                                        <Skeleton className="w-24 h-4" />
                                    </footer>
                                </div>
                            </div>
                            <section className={`${day ? 'hidden sm:block' : 'hidden'} w-full`}>
                                <header className="mt-8">
                                    <Skeleton className="w-20 h-5" />
                                </header>
                                {/* <ScrollArea className="mt-4 p-4 w-full sm:h-[500px]">
                                    <TimeSlots 
                                        startHour={startTime} 
                                        endHour={endTime} 
                                        duration={duration}
                                        date={day}
                                        minimumBookingNotice={event.minimumBookingNotice}
                                        />
                                </ScrollArea> */}
                            </section>
                        </div>
                    </section>
                </div>   
            </div>
        </main>
    )
}

export default CalendarSkeleton;