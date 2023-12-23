import Image from "next/image";
import Link from "next/link";

// shadcn
import { Checkbox } from "@/components/ui/checkbox";

const MeetingCard: React.FC = () => {
    return (
    <div className="rounded border border-t-0 border-gray-calendar-200 bg-white shadow-md cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg">
        <hr className="h-1.5 bg-[#FDB022] rounded-tl rounded-tr "/>
        <div className="mx-4 my-[18px]">
            <div className="flex justify-between">
                <Checkbox className="w-4 h-4"/>
                <button className="flex items-center gap-1 cursor-pointer">
                    <Image
                    src="/setting-2.svg"
                    alt="Setting Icon"
                    width={16}
                    height={16}
                    />
                    <Image
                    src="/arrow-down-gray.svg"
                    alt="Arrow down icon"
                    width={12}
                    height={12}
                    />
                </button>
            </div>
            <div className="mt-4 flex flex-col gap-4">
                <div className="gap-1">
                    <h3 className="font-bold text-gray-calendar-900">1 Hour Meeting</h3>
                    <span className="text-xs">1hr, One-on-One</span>
                </div>
                <Link 
                href="https://book-me-omega.vercel.app/ecrow5/1-hour"
                className="text-xs text-primary font-medium hover:underline">View Booking Page</Link>
            </div>
        </div>
        <div className="border-t border-gray-calendar-200">
            <div className="my-3 mx-4 flex justify-between items-center">
                <button className="flex gap-1.5 cursor-pointer hover:underline">
                    <Image
                    src="/copy-purp.svg"
                    alt="Copy Icon"
                    width={16}
                    height={16}
                    />
                    <span className="font-medium text-[#6938EF] text-xs">Copy Link</span>
                </button>
                <button className="rounded-full py-1.5 px-3 border border-primary flex gap-1 hover:bg-primary-50">
                    <Image
                    src="/flash.svg"
                    alt="Flash Icon"
                    width={16}
                    height={16}
                    />
                    <span className="font-bold text-primary text-xs">Share</span>
                </button>
            </div>
        </div>
    </div>
    )
}

export default MeetingCard;