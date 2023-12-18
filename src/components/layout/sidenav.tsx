"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from 'next/navigation'

// components
import { Button } from "@/components/ui/button"

// icons
import Availability from "@/components/icons/availability";
import Crown from "@/components/icons/crown";
import Integrations from "@/components/icons/integrations";
import Routing from "@/components/icons/routing";
import Workflows from "@/components/icons/workflows";
import ScheduledEvents from "@/components/icons/scheduled-events";
import EventTypeIcon from "@/components/icons/event-type-icon";

const SideNav: React.FC = () =>  {
    const pathname = usePathname();

    return (
        <aside className="w-[250px] h-[100vh] border-r border-gray-calendar-200 flex flex-col justify-between">
            <nav className="px-4">
                <Image 
                src="/book-me-logo.svg"
                alt="Book Me Logo"
                width={70}
                height={30}
                priority={true}
                className='pt-[29px]'
                />
                <Button className="mt-[29px] w-full h-[34px] flex items-center justify-center bg-primary rounded-full gap-1.5">
                    <Image 
                    src="/add.svg"
                    alt="Calendar Icon"
                    width={16}
                    height={16}
                    priority={true}
                    />
                    <span className="font-medium text-sm text-white">Create</span>
                </Button>
                <ul className="mt-7 flex flex-col gap-2">
                    <li>
                        <Link href="/hub/event-types" className={`flex items-center gap-3 ${pathname === '/hub/event-types' ? 'bg-primary-50 text-[#6938EF]' : 'bg-white text-black'} py-[8px] rounded-lg pl-[18px]`}>
                            <EventTypeIcon 
                            color={pathname === '/hub/event-types' ? '#6938EF' : '#101828'}
                            />
                            <span className="font-bold text-sm">Event Types</span>
                        </Link>
                    </li>
                    <li>
                        <Link href="/hub/scheduled-events" className={`flex items-center gap-3 ${pathname === '/hub/scheduled-events' ? 'bg-primary-50 text-[#6938EF]' : 'bg-white text-black'} py-[8px] rounded-lg pl-[18px]`}>
                            <ScheduledEvents
                            color={pathname === '/hub/scheduled-events' ? '#6938EF' : '#101828'}
                            />
                            <span className="font-bold text-sm">Scheduled Events</span>
                        </Link>
                    </li>
                    <li>
                        <Link href="/hub/workflows" className={`flex items-center gap-3 ${pathname === '/hub/workflows' ? 'bg-primary-50 text-[#6938EF]' : 'bg-white text-black'} py-[8px] rounded-lg pl-[18px]`}>
                            <Workflows
                            color={pathname === '/hub/workflows' ? '#6938EF' : '#101828'}
                            />
                            <span className="font-bold text-sm ">Workflows</span>
                        </Link>
                    </li>
                    <li>
                        <Link href="/hub/routing" className={`flex items-center gap-3 ${pathname === '/hub/routing' ? 'bg-primary-50 text-[#6938EF]' : 'bg-white text-black'} py-[8px] rounded-lg pl-[18px]`}>
                            <Routing
                            color={pathname === '/hub/routing' ? '#6938EF' : '#101828'}
                            />
                            <span className="font-bold text-sm ">Routing</span>
                        </Link>
                    </li>
                </ul>
            </nav>
            <nav className="px-4 mb-[35px]">
                <div className="border border-[#D5E1FD] bg-[#F1F5FE] rounded-lg mb-4">
                    <div className="p-4 text-gray-calendar-900">
                        <Image
                        src="/share-blue.svg"
                        alt="Share Icon"
                        width={16}
                        height={16}
                        priority={true}
                        />
                        <h3 className="mt-2 text-sm font-bold">Upgrade your subscription</h3>
                        <p className="mt-1 text-[10px] leading-[15px]">Get even more of the BookMe features you need</p>
                    </div>
                </div>
                <ul className="mt-7 flex flex-col gap-2">
                    <li>
                        <Link href="/hub/availability" className={`flex items-center gap-3 ${pathname === '/hub/availability' ? 'bg-primary-50 text-[#6938EF]' : 'bg-white text-black'} py-[8px] rounded-lg pl-[18px]`}>
                            <Availability
                            color={pathname === '/hub/availability' ? '#6938EF' : '#101828'}
                            />
                            <span className="font-bold text-sm ">Availability</span>
                        </Link>
                    </li>
                    <li>
                        <Link href="/hub/integrations" className={`flex items-center gap-3 ${pathname === '/hub/integrations' ? 'bg-primary-50 text-[#6938EF]' : 'bg-white text-black'} py-[8px] rounded-lg pl-[18px]`}>
                            <Integrations
                            color={pathname === '/hub/integrations' ? '#6938EF' : '#101828'}
                            />
                            <span className="font-bold text-sm ">Integrations & Apps</span>
                        </Link>
                    </li>
                    <li>
                        <Link href="/hub/admin" className={`flex items-center gap-3 ${pathname === '/hub/admin' ? 'bg-primary-50 text-[#6938EF]' : 'bg-white text-black'} py-[8px] rounded-lg pl-[18px]`}>
                            <Crown
                            color={pathname === '/hub/admin' ? '#6938EF' : '#101828'}
                            />
                            <span className="font-bold text-sm ">Admin Center</span>
                        </Link>
                    </li>
                    <li>
                        <button className="w-full flex items-center gap-3 bg-white py-[8px] rounded-lg pl-[18px] hover:bg-primary-50">
                            <Image
                            src="/info-circle.svg"
                            alt="Routing Icon"
                            width={16}
                            height={16}
                            priority={true}
                            />
                            <span className="font-bold text-sm ">Help</span>
                            <Image
                            src="/arrow-down-black.svg"
                            alt="Click for Options"
                            width={16}
                            height={16}
                            priority={true}
                            />
                        </button>
                    </li>
                </ul>
            </nav>
        </aside>
    );
}

export default SideNav;