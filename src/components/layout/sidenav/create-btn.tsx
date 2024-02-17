"use client";
import { useState } from "react";
import Image from "next/image";

//shadcn
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
  } from "@/components/ui/popover"
import { Button } from "@/components/ui/button";

interface Props {
    isHovered: boolean;
}

interface CreateBtnLinkProps {
    image: string;
    title: string;
    description: string;
    disabled?: boolean;
}

const CreateBtnLink: React.FC<CreateBtnLinkProps> = ({ image, title, description, disabled }) => {
    return (
    <button className={`w-full p-4 flex items-start gap-2 ${disabled ? 'cursor-not-allowed' : 'hover:bg-primary-50'}`}>
        <Image
        src={image}
        alt={`${title} Icon`}
        width={20}
        height={20}
        priority={true}
        className={`${disabled ? 'text-[#D0D5DD]' : 'text-gray-calendar-900'}'`}
        />
        <div className={`${disabled ? 'text-[#D0D5DD]' : 'text-gray-calendar-900'} flex flex-col items-start gap-1`}>
            <span className="font-extrabold text-xs">{title}</span>
            <p className="font-semibold text-[11px] text-start">{description}</p>
        </div>
    </button>
    )
};

const CreateBtn: React.FC<Props> = ({ isHovered }) => {
    const [open, setOpen] = useState<boolean>(false);

    return (
    <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger className="mt-[29px] w-full h-[34px] flex items-center justify-center bg-primary rounded-full gap-1.5 hover:opacity-90 transition-opacity">
            <Image 
            src="/add.svg"
            alt="Calendar Icon"
            width={16}
            height={16}
            priority={true}
            />
            <span className={`truncate font-medium text-sm text-white sm:opacity-100 ${isHovered ? 'delay-200 opacity-100 md:block' : 'md:opacity-0 md:hidden'} lg:block lg:opacity-100 transition-opacity duration-300 ease-in-out`}>Create</span>
        </PopoverTrigger>
        <PopoverContent className="w-[100vw] sm:w-[311px] sm:h-[256px] p-0 overflow-clip sm:ml-2" onOpenAutoFocus={(e) => e.preventDefault()}>
            <CreateBtnLink 
            image="/document-text.svg"
            title="Event type"
            description="Create a new template for your regularly scheduled events."
            />
            <CreateBtnLink 
            image="/clock-disabled.svg"
            title="One-off meeting"
            description="Invite someone to pick a time to meet with you."
            disabled
            />
            <CreateBtnLink 
            image="/note-add-disabled.svg"
            title="Meeting poll"
            description="Schedule a group meeting after offering times for a vote."
            disabled
            />
            <div className="mx-4 py-4">
                <Button onClick={() => setOpen(false)} className="sm:hidden w-full h-10 text-xs bg-white border text-primary border-primary rounded-3xl hover:bg-primary-50">Close</Button>
            </div>  
        </PopoverContent>
    </Popover>
    )
};

export default CreateBtn;