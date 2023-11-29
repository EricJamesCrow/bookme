import Image from 'next/image';
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";

// utils
import { formatTitle } from "@/lib/utils/resend-utils";

// TODO: Github actions will fail to generate if there are no bookings

export const revalidate = 0;

function formatDateRange(startDate: Date, endDate: Date, timeZone: string): string {
    // Options for date formatting
    const dateOptions: Intl.DateTimeFormatOptions = {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: timeZone
    };

    // Options for time formatting
    const timeOptions: Intl.DateTimeFormatOptions = {
        hour: 'numeric',
        minute: 'numeric',
        hour12: true,
        timeZone: timeZone
    };

    // Format the start and end times
    const formattedStartTime = new Intl.DateTimeFormat('en-US', timeOptions).format(startDate);
    const formattedEndTime = new Intl.DateTimeFormat('en-US', timeOptions).format(endDate);

    // Assuming both dates are on the same day, format only one date
    const formattedDate = new Intl.DateTimeFormat('en-US', dateOptions).format(startDate);

    return `${formattedStartTime} - ${formattedEndTime}, ${formattedDate}`;
}

export async function generateStaticParams() {
    const users = await prisma.user.findMany({
        include: {
            eventTypes: {
                include: {
                    bookings: true,
                }
            },
        },
    });

    return users.flatMap(user =>
        user.eventTypes.flatMap(eventType =>
            eventType.bookings.map(booking => ({
                username: user.username,
                eventType: eventType.title.toLowerCase(),
                uuid: booking.uuid,
            }))
        )
    );
}

const BookingPage = async({ params: { uuid } }: { params: { uuid: string } }) => {
    const booking = await prisma.booking.findFirst({
        where: {
            uuid: uuid,
        },
        include: {
            eventType: {
                select: {
                    title: true,
                    locations: true,
                    user: {
                        select: {
                            name: true,
                        }
                    }
                }
            },
            attendees: {
                select: {
                    timeZone: true,
                }
            }
        }
    })

    if (!booking) return notFound();
    const { startTime, endTime } = booking;
    const { title, user } = booking.eventType;
    const { timeZone } = booking.attendees[0];
    const formattedDateRange = formatDateRange(startTime, endTime, timeZone);
    
    return (
        <main className="my-4 w-full flex flex-col items-center sm:px-6">
            <section className="flex flex-col justify-between w-full sm:max-w-[680px] lg:max-w-[1040px] min-h-[693px] sm:rounded-xl sm:border border-gray-200 bg-white sm:shadow-md transition-all duration-200 ease-in-out">
                <header className="mt-12 mx-auto text-center flex flex-col gap-6">
                    <h2 className="text-gray-calendar-900 font-bold text-base">Confirmed</h2>
                    <h3 className="text-gray-calendar-700 max-w-[273px]">You are scheduled in {user.name}.</h3>
                </header>
                <section className="-mt-24 w-full mx-auto lg:w-[471px] h-[305px] border-t border-b border-gray-calendar-300">
                    <div className="m-6 mx-4 flex flex-col justify-between items-center h-[80%]">
                        <div className="flex flex-col gap-4">
                            <div className="flex gap-2">
                                <Image
                                src="/ellipse.svg"
                                width={24}
                                height={24}
                                alt={`Meeting Icon`}
                                />
                                <h2 className="text-base font-semibold">{formatTitle(title)}</h2>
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
                                <span className="text-gray-calendar-500 font-semibold leading-tight">{formattedDateRange}</span>
                            </div>
                            <div className="flex items-start sm:items-center lg:items-start gap-2">
                                <Image
                                    src="/global.svg"
                                    alt="Video image"
                                    width={20}
                                    height={20}
                                />
                                <span className="text-gray-calendar-500 font-semibold leading-tight">{timeZone}</span>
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