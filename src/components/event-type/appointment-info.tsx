import Image from 'next/image';
import { useRouter } from 'next/navigation'

// components
import BackArrowIcon from "@/components/ui/back-arrow-icon";

// types
import { EventType } from "@/lib/types/event-type";

const colorMap: Record<ColorKey, string> = {
    RED: 'text-[#E60023]',
    PINK: 'text-[#FF1493]',
    VIOLET: 'text-[#7A5AF8]',
    BLUE: 'text-[#4169E1]',
    GREEN: 'text-[#32CD32]',
};
type ColorKey = 'RED' | 'PINK' | 'VIOLET' | 'BLUE' | 'GREEN';

interface Props {
    name: string | null;
    event: EventType;
    eventDetails: boolean;
    setEventDetails: (value: boolean) => void;
}

const AppointmentInfo: React.FC<Props> = ({ name, event, eventDetails, setEventDetails }) => {
    const router = useRouter();
    const handleClick: React.MouseEventHandler<HTMLButtonElement> = (e) => {
        e.preventDefault();
        return eventDetails && setEventDetails(!eventDetails);
    }
    const handleGoBack: React.MouseEventHandler<SVGSVGElement> = (e) => {
        e.preventDefault();
        if(!eventDetails) return router.back();
    }

    const colorClass = colorMap[event.color as ColorKey] || colorMap['VIOLET'];

    return (
        <aside className="relative lg:w-45/100 sm:min-w-[390px] pb-4 px-4 sm:pt-4 lg:p-8">
            <button aria-label="Go back" onClick={handleClick} className="absolute lg:static border border-gray-calendar-300 transition hover:bg-primary-50 rounded-full h-10 w-10 flex items-center justify-center">
                {/* <Image
                src="/arrow-back.svg"
                alt="Go back"
                width={24}
                height={24}
                onClick={handleGoBack}
                /> */}
                <BackArrowIcon 
                color={event.color}
                onClick={handleGoBack}
                />
            </button>
            <div className="flex flex-col h-full justify-between lg:ml-1">
                <section>
                    <header className="flex flex-col items-center lg:items-start mt-2 lg:mt-6">
                        <h2 className="text-gray-calendar-500 font-semibold">{name}</h2>
                        <h3 className="mt-1 font-bold text-2xl text-gray-calendar-800">{event.title}</h3>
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
                                <span className="text-gray-calendar-500 font-semibold">{`${event.duration} min`}</span>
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
                        <p className="sm:text-center mt-4 lg:mt-8 text-gray-calendar-600 text-sm lg:text-start">{event.description}</p>
                    </div>
                </section>
                <footer className="mb-8 -ml-1 hidden lg:block">
                    <button className={`${colorClass} font-medium text-xs mt-20 hover:underline`}>Cookie Settings</button>
                </footer>
            </div>
        </aside>
    )
}

export default AppointmentInfo;