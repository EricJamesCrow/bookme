import Image from 'next/image';
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";

export const revalidate = 0;

const BookingPage = async({ params: { username, eventType, uuid } }: { params: { username: string, eventType: string, uuid: string } }) => {
    return (
        <main className="my-4 w-full flex flex-col items-center sm:px-6">
            <section className="flex flex-col justify-between w-full sm:max-w-[680px] lg:max-w-[1040px] min-h-[693px] sm:rounded-xl sm:border border-gray-200 bg-white sm:shadow-md transition-all duration-200 ease-in-out">
                <header className="mt-12 mx-auto text-center flex flex-col gap-6">
                    <h2 className="text-gray-calendar-900 font-bold text-base">Confirmed</h2>
                    <h3 className="text-gray-calendar-700 max-w-[273px]">You are scheduled in John Doe.</h3>
                </header>
                <section className="-mt-24 w-full mx-auto lg:w-[407px] h-[305px] border-t border-b border-gray-calendar-300">
                    <div className="m-6 mx-4 flex flex-col justify-between items-center h-[80%]">
                        <div className="flex flex-col gap-4">
                            <div className="flex gap-2">
                                <Image
                                src="/ellipse.svg"
                                width={24}
                                height={24}
                                alt={`Meeting Icon`}
                                />
                                <h2 className="text-base font-semibold">30 Minute Meeting</h2>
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
                            <div className="flex items-start sm:items-center lg:items-start gap-2">
                                <Image
                                    src="/calendar.svg"
                                    alt="Video image"
                                    width={20}
                                    height={20}
                                />
                                <span className="text-gray-calendar-500 font-semibold leading-tight">2:30 - 03:30, Friday, June 15, 2023</span>
                            </div>
                            <div className="flex items-start sm:items-center lg:items-start gap-2">
                                <Image
                                    src="/global.svg"
                                    alt="Video image"
                                    width={20}
                                    height={20}
                                />
                                <span className="text-gray-calendar-500 font-semibold leading-tight">West Africa Time</span>
                            </div>
                        </div>
                        <p className="text-xs calendar-gray-900">A confirmation email has been sent to your email address.</p>
                    </div>
                </section>
                <footer className="mb-8 ml-10">
                    <button className="text-primary font-medium text-xs hover:underline">Cookie Settings</button>
                </footer>
            </section>
        </main>
    )
}

export default BookingPage;