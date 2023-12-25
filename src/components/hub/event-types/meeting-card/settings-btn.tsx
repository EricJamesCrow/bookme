"use client";
import { useState } from "react";
import Image from "next/image";

// shadcn
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
  } from "@/components/ui/popover"
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";

// icons
import SettingsIcon from "@/components/icons/settings";

const SettingsBtn: React.FC = () => {
    const [open, setOpen] = useState(false)

    // Event handler to stop propagation and toggle popover
    const handleTriggerClick = (e: React.MouseEvent) => {
        e.stopPropagation(); // Stop event from propagating up
        setOpen(!open);
    };
    

    const handleActionClick = (e: React.MouseEvent) => {
        e.stopPropagation(); // Stop event from propagating up
        // Additional action logic here...
    };
    return (
    <Popover open={open} onOpenChange={setOpen} > 
        <PopoverTrigger className="flex items-center gap-1 cursor-pointer" onClick={handleTriggerClick}>
            <SettingsIcon color='#667085'/>
            <Image
            src="/arrow-down-gray.svg"
            alt="Arrow down icon"
            width={12}
            height={12}
            className={`transform ${open ? 'rotate-180' : 'rotate-0'} transition`}
            />
        </PopoverTrigger>
        <PopoverContent className="w-[100vw] sm:w-40 p-0 pb-4 sm:pb-0" onOpenAutoFocus={(e) => e.preventDefault()} align="end">
            <div className="text-gray-calendar-500 my-2 md:my-0">
                <button className="p-2 px-4 w-full flex gap-2 text-xs items-center hover:bg-primary-50">
                    <Image
                    src="/edit-2-gray.svg"
                    alt="Edit Icon"
                    width={16}
                    height={16}
                    />
                    <span>Edit</span>
                </button>
                <button className="p-2 px-4 w-full flex gap-2 text-xs items-center hover:bg-primary-50">
                    <Image
                    src="/note-add.svg"
                    alt="Add Note Icon"
                    width={16}
                    height={16}
                    />
                    <span>Add Note</span>
                </button>
                <button className="p-2 px-4 w-full flex gap-2 text-xs items-center hover:bg-primary-50">
                    <Image
                    src="/copy-gray.svg"
                    alt="Copy Icon"
                    width={16}
                    height={16}
                    />
                    <span>Clone</span>
                </button>
                <button className="p-2 px-4 w-full flex gap-2 text-xs items-center hover:bg-primary-50">
                    <Image
                    src="/trash-gray.svg"
                    alt="Trash Icon"
                    width={16}
                    height={16}
                    />
                    <span>Delete</span>
                </button>
            </div>
            <div className="border-t border-gray-calendar-200">
                <div className="py-2 px-4 flex justify-between items-center rounded cursor-pointer hover:bg-primary-50">
                    <div className="text-xs text-gray-calendar-500">On/Off</div>
                    <Switch/>
                </div>
            </div>
            <div className="mx-4">
                <Button onClick={() => setOpen(false)} className="sm:hidden w-full h-10 text-xs bg-white border text-primary border-primary rounded-3xl hover:bg-primary-50">Close</Button>
            </div>      
            </PopoverContent>
    </Popover>
    )
}

export default SettingsBtn;