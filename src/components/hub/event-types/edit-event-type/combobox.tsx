/** @format */

"use client";
import * as React from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

// icons
import Elipse from "@/components/icons/elipse";

const colors = [
  "#7A5AF8",
  "#F472B6",
  "#FCD34D",
  "#34D399",
  "#60A5FA",
  "#A78BFA",
  "#EC4899",
  "#F97316",
  "#F59E0B",
  "#10B981",
] as const;

type EventTypeColor = (typeof colors)[number];

export function Combobox({
  inputProps,
  color = "#7A5AF8",
  onChangeColor,
}: {
  inputProps?: any;
  color?: string;
  onChangeColor?: (e: EventTypeColor) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState(color);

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
            <Elipse color={value} />
            <ChevronDown className="h-4 w-4 shrink-0 text-gray-calendar-400" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-[100vw] sm:w-[170px] sm:h-[100px] py-3 px-4 sm:pb-0"
          align="start"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <div>
            <h1 className="text-gray-calendar-900 text-[13px] font-extrabold">
              Event color
            </h1>
          </div>
          <div className="mt-2 grid grid-cols-5 gap-2">
            {colors.map((i, idx) => (
              <div
                key={idx}
                // @ts-ignore
                onClick={() => {
                  setValue(i);
                  // @ts-ignore
                  onChangeColor(i);
                }}
                className="cursor-pointer"
              >
                <Elipse color={i} />
              </div>
            ))}
          </div>
          <div className="mx-4">
            <Button
              onClick={() => setOpen(false)}
              className="sm:hidden w-full h-10 text-xs bg-white border text-primary border-primary rounded-3xl hover:bg-primary-50"
            >
              Close
            </Button>
          </div>
        </PopoverContent>
      </Popover>
      <Input
        {...inputProps}
        className="-ml-2 h-10 rounded-none rounded-tr-lg rounded-br-lg focus:border-[1.5px]"
        placeholder="Name your event"
      />
    </div>
  );
}
