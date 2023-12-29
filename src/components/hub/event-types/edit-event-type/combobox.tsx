"use client"
import * as React from "react"
import { ChevronDown } from "lucide-react"
 
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

// icons
import Elipse from "@/components/icons/elipse";

export function Combobox() {
  const [open, setOpen] = React.useState(false)
  const [value, setValue] = React.useState("")
 
  return (
    <div className="flex gap-0">
        <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
            <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="justify-between px-[13px] gap-1 rounded-none rounded-tl-lg rounded-bl-lg"
            >
                <Elipse color="#7A5AF8" />
                <ChevronDown className="h-4 w-4 shrink-0 text-gray-calendar-400" />
            </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[100vw] sm:w-[170px] sm:h-[100px] py-3 px-4 sm:pb-0" align="start" onOpenAutoFocus={(e) => e.preventDefault()}>
            <div>
                <h1 className="text-gray-calendar-900 text-[13px] font-extrabold">Event color</h1>
            </div>
            <div className="mt-2 grid grid-cols-5 gap-2">
                    <Elipse color="#7A5AF8" />
                    <Elipse color="#F472B6" />
                    <Elipse color="#FCD34D" />
                    <Elipse color="#34D399" />
                    <Elipse color="#60A5FA" />
                    <Elipse color="#A78BFA" />
                    <Elipse color="#EC4899" />
                    <Elipse color="#F97316" />
                    <Elipse color="#F59E0B" />
                    <Elipse color="#10B981" />
            </div>
            <div className="mx-4">
                <Button onClick={() => setOpen(false)} className="sm:hidden w-full h-10 text-xs bg-white border text-primary border-primary rounded-3xl hover:bg-primary-50">Close</Button>
            </div>           
        </PopoverContent>
        </Popover>
        <Input className="-ml-2 h-10 rounded-none rounded-tr-lg rounded-br-lg focus:border-[1.5px]" placeholder="Name your event"/>
    </div>
  )
}