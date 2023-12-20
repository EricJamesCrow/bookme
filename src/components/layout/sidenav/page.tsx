"use client";
import Image from "next/image";
import { useState } from "react";
import { usePathname } from 'next/navigation'

// components
import NavBtn from "@/components/layout/sidenav/nav-btn"
import HelpBtn from "@/components/layout/sidenav/help-btn"
import CreateBtn from "@/components/layout/sidenav/create-btn"

// icons
import Availability from "@/components/icons/availability";
import Crown from "@/components/icons/crown";
import Integrations from "@/components/icons/integrations";
import Routing from "@/components/icons/routing";
import Workflows from "@/components/icons/workflows";
import ScheduledEvents from "@/components/icons/scheduled-events";
import EventTypeIcon from "@/components/icons/event-type-icon";

const SideNav: React.FC = () =>  {
    const [isHovered, setIsHovered] = useState(false);
    const pathname = usePathname();

    return (
        <aside 
        className="fixed lg:static w-full hidden md:flex md:max-w-[50px] lg:max-w-[250px] hover:max-w-[250px] duration-300 transition-all h-[100vh] border-r border-gray-calendar-200 bg-white flex-col justify-between overflow-x-hidden"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        >
            <nav className="px-2">
                <Image 
                src="/book-me-logo.svg"
                alt="Book Me Logo"
                width={70}
                height={30}
                priority={true}
                className='pt-[29px] min-h-[30px] min-w-[70px]'
                />
                <CreateBtn
                isHovered={isHovered}
                />
                <ul className="mt-7 flex flex-col gap-2">
                    <li>
                        <NavBtn
                        isHovered={isHovered}
                        href="/hub/event-types"
                        pathname={pathname}
                        label="Event Types"
                        Icon={EventTypeIcon}
                        />
                    </li>
                    <li>
                        <NavBtn
                        isHovered={isHovered}
                        href="/hub/scheduled-events"
                        pathname={pathname}
                        label="Scheduled Events"
                        Icon={ScheduledEvents}
                        />
                    </li>
                    <li>
                        <NavBtn
                        isHovered={isHovered}
                        href="/hub/workflows"
                        pathname={pathname}
                        label="Workflows"
                        Icon={Workflows}
                        />
                    </li>
                    <li>
                        <NavBtn
                        isHovered={isHovered}
                        href="/hub/routing"
                        pathname={pathname}
                        label="Routing"
                        Icon={Routing}
                        />
                    </li>
                </ul>
            </nav>
            <nav className="px-2 mb-[35px]">
                <div className={`${isHovered ? 'delay-200 duration-500 opacity-100' : 'md:opacity-0'} lg:opacity-100 transition w-[232px] border border-[#D5E1FD] bg-[#F1F5FE] rounded-lg mb-4`}>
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
                        <NavBtn
                        isHovered={isHovered}
                        href="/hub/availability"
                        pathname={pathname}
                        label="Availability"
                        Icon={Availability}
                        />
                    </li>
                    <li>
                        <NavBtn
                        isHovered={isHovered}
                        href="/hub/integrations"
                        pathname={pathname}
                        label="Integrations & Apps"
                        Icon={Integrations}
                        />
                    </li>
                    <li>
                        <NavBtn
                        isHovered={isHovered}
                        href="/hub/admin"
                        pathname={pathname}
                        label="Admin Center"
                        Icon={Crown}
                        />
                    </li>
                    <li>
                    <HelpBtn
                    isHovered={isHovered}
                    />
                    </li>
                </ul>
            </nav>
        </aside>
    );
}

export default SideNav;