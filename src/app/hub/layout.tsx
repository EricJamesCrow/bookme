"use client";
import { useState } from "react";
import { usePathname } from 'next/navigation'
import Image from 'next/image';
import { useSession } from "next-auth/react";
import Link from 'next/link';

// components
import SideNav from '@/components/layout/sidenav/page'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);
    const { data: session } = useSession();

    const pathSegments = pathname.split('/');

    const isEventTypesPage = pathSegments.length === 4 && 
                             pathSegments[1] === 'hub' &&
                             pathSegments[2] === 'event-types' &&
                             !!pathSegments[3]; 

    const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsMobileOpen(!isMobileOpen);
    }

    return (
        <div className='flex min-h-screen'>
            {!isEventTypesPage && <SideNav isMobileOpen={isMobileOpen} setIsMobileOpen={setIsMobileOpen}/>}
            <div className="w-full bg-gray-calendar-50">
                {!isEventTypesPage && <header className="z-10 sticky top-0 flex justify-between items-center bg-gray-calendar-50 py-7 px-2 md:px-7 lg:px-[78px]">
                    <div className="md:invisible flex gap-1.5 items-center">
                        <Image
                        src={isMobileOpen ? "/close.svg" : "/menu.svg"}
                        alt="Menu Icon"
                        width={16}
                        height={16}
                        priority={true}
                        className="cursor-pointer"
                        onClick={handleClick}
                        />
                        <Link href="/">
                            <Image
                            src="/book-me-logo.svg"
                            alt="Book Me Logo"
                            width={70}
                            height={30}
                            priority={true}
                            />
                        </Link>
                    </div>
                    <div className="flex gap-5">
                        <button className="items-center gap-1.5 hidden md:flex">
                            <Image
                            src="/magic-star.svg"
                            alt="Magic Star"
                            width={16}
                            height={16}
                            priority={true}
                            />
                            <span className="text-xs font-bold text-primary">Take a look around</span>
                        </button>
                        <button className="border border-primary hover:bg-primary-50 transition rounded-full flex gap-1.5 py-1.5 px-[18px]">
                            <Image
                            src="/link-2.svg"
                            alt="Invite Users Icon"
                            width={16}
                            height={16}
                            priority={true}
                            />
                            <span className="hidden md:block text-xs font-bold text-primary">Invite Users</span>
                        </button>
                        <button className="-ml-3 flex items-center gap-2">
                            <div className="flex items-center justify-center h-[30px] w-[30px] bg-gray-calendar-200 rounded-full">
                                <span className="text-gray-calendar-900 text-xs font-bold">{session && session.user.name[0]}</span>
                            </div>
                            <Image
                            src="/arrow-down-black.svg"
                            alt="Chevron Down Icon"
                            width={16}
                            height={16}
                            priority={true}
                            />
                        </button>
                    </div>
                </header>}
                <main className={!isEventTypesPage ? 'mx-8 md:ml-20 lg:ml-80 lg:mr-16 bg-gray-calendar-50' : 'bg-gray-calendar-50'}>
                    {children}
                </main>
            </div>
        </div>
    )
}
