import Image from "next/image";

// shadcn
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
  } from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch" 
import { ScrollArea } from "@/components/ui/scroll-area"

const TimezoneSelect: React.FC = () => {
    return (
        <Popover>
        <div>
            <label className="block text-gray-800 text-md font-bold">Time zone</label>
            <PopoverTrigger className="p-1 px-2 flex items-center gap-2 cursor-pointer rounded-3xl hover:bg-gray-200">
                <Image
                src="/global.svg"
                alt="Global Icon"
                width={16}
                height={16}
                />
                <p className="text-sm text-gray-900 font-normal">West Africa Time (22:06)</p>
                <Image
                src="/gray-arrow-down.svg"
                alt="Arrow Down Icon"
                width={9}
                height={9}
                />
            </PopoverTrigger>
            <PopoverContent className="w-[340px]">
                <Input
                className="h-10 text-xs text-gray-calendar-400"
                placeholder="Search..."
                />
                <div className="mt-4 mb-2 flex justify-between">
                    <label className="block text-gray-800 text-md font-bold">Time zone</label>
                    <div className="text-xs text-gray-calendar-500 flex gap-2 items-center cursor-pointer rounded-3xl">
                        <label>am/pm</label>
                        <Switch/>
                        <label>24h</label>
                    </div>
                </div>
                <ScrollArea className="h-56 -mx-4">
                    <h4 className="ml-4 my-2 text-sm font-bold text-gray-calendar-900">US/CANADA</h4>
                    <button className="p-2 px-4 w-full flex justify-between text-xs text-gray-calendar-700 hover:text-white hover:bg-primary">
                        <p>Pacific Time - US & Canada</p>
                        <p>14:06</p>
                    </button>
                    <button className="p-2 px-4 w-full flex justify-between text-xs text-gray-calendar-700 hover:text-white hover:bg-primary">
                        <p>Mountain Time - US & Canada</p>
                        <p>14:06</p>
                    </button>
                    <button className="p-2 px-4 w-full flex justify-between text-xs text-gray-calendar-700 hover:text-white hover:bg-primary">
                        <p>Central Time - US & Canada</p>
                        <p>14:06</p>
                    </button>
                    <button className="p-2 px-4 w-full flex justify-between text-xs text-gray-calendar-700 hover:text-white hover:bg-primary">
                        <p>Eastern Time - US & Canada</p>
                        <p>14:06</p>
                    </button>
                    <h4 className="ml-4 my-2 text-sm font-bold text-gray-calendar-900">AMERICA</h4>
                    <button className="p-2 px-4 w-full flex justify-between text-xs text-gray-calendar-700 hover:text-white hover:bg-primary">
                        <p>America/Adak</p>
                        <p>14:06</p>
                    </button>
                    <button className="p-2 px-4 w-full flex justify-between text-xs text-gray-calendar-700 hover:text-white hover:bg-primary">
                        <p>Mountain Time - US & Canada</p>
                        <p>14:06</p>
                    </button>
                    <button className="p-2 px-4 w-full flex justify-between text-xs text-gray-calendar-700 hover:text-white hover:bg-primary">
                        <p>Mountain Time - US & Canada</p>
                        <p>14:06</p>
                    </button>
                    <button className="p-2 px-4 w-full flex justify-between text-xs text-gray-calendar-700 hover:text-white hover:bg-primary">
                        <p>Mountain Time - US & Canada</p>
                        <p>14:06</p>
                    </button>
                    <button className="p-2 px-4 w-full flex justify-between text-xs text-gray-calendar-700 hover:text-white hover:bg-primary">
                        <p>Mountain Time - US & Canada</p>
                        <p>14:06</p>
                    </button>
                </ScrollArea>
            </PopoverContent>
        </div>
        </Popover>
    )
}

export default TimezoneSelect;