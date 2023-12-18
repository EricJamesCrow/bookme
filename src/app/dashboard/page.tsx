import { type NextPage } from "next";
import Image from "next/image";
import Link from "next/link";
// components
import { Button } from "@/components/ui/button"

const Dashboard: NextPage = () =>  {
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
                        <Link href="/dashboard/event-types" className="flex gap-3 bg-primary-50 py-[8px] rounded-lg pl-[18px]">
                            <Image
                            src="/link.svg"
                            alt="Link Icon"
                            width={16}
                            height={16}
                            priority={true}
                            />
                            <span className="font-bold text-sm text-[#6938EF]">Event Types</span>
                        </Link>
                    </li>
                    <li>
                        <Link href="/dashboard/scheduled-events" className="flex gap-3 bg-white py-[8px] rounded-lg pl-[18px] hover:bg-primary-50">
                            <Image
                            src="/calendar-edit-black.svg"
                            alt="Link Icon"
                            width={16}
                            height={16}
                            priority={true}
                            />
                            <span className="font-bold text-sm text-black">Scheduled Events</span>
                        </Link>
                    </li>
                    <li>
                        <Link href="/dashboard/workflows" className="flex gap-3 bg-white py-[8px] rounded-lg pl-[18px] hover:bg-primary-50">
                            <Image
                            src="/share.svg"
                            alt="Workflows Icon"
                            width={16}
                            height={16}
                            priority={true}
                            />
                            <span className="font-bold text-sm text-black">Workflows</span>
                        </Link>
                    </li>
                    <li>
                        <Link href="/dashboard/routing" className="flex gap-3 bg-white py-[8px] rounded-lg pl-[18px] hover:bg-primary-50">
                            <Image
                            src="/routing.svg"
                            alt="Routing Icon"
                            width={16}
                            height={16}
                            priority={true}
                            />
                            <span className="font-bold text-sm text-black">Routing</span>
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
                        <Link href="/dashboard/availability" className="flex gap-3 bg-white py-[8px] rounded-lg pl-[18px] hover:bg-primary-50">
                            <Image
                            src="/clock-black.svg"
                            alt="Availability Icon"
                            width={16}
                            height={16}
                            priority={true}
                            />
                            <span className="font-bold text-sm text-black">Availability</span>
                        </Link>
                    </li>
                    <li>
                        <Link href="/dashboard/integrations" className="flex gap-3 bg-white py-[8px] rounded-lg pl-[18px] hover:bg-primary-50">
                            <Image
                            src="/category-2.svg"
                            alt="Link Icon"
                            width={16}
                            height={16}
                            priority={true}
                            />
                            <span className="font-bold text-sm text-black">Integrations & Apps</span>
                        </Link>
                    </li>
                    <li>
                        <Link href="/dashboard/admin" className="flex gap-3 bg-white py-[8px] rounded-lg pl-[18px] hover:bg-primary-50">
                            <Image
                            src="/crown.svg"
                            alt="Workflows Icon"
                            width={16}
                            height={16}
                            priority={true}
                            />
                            <span className="font-bold text-sm text-black">Admin Center</span>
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
                            <span className="font-bold text-sm text-black">Help</span>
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

export default Dashboard;