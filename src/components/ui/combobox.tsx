/** @format */

"use client";
import * as React from "react";
import { Check, ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface User {
  value: string;
  label: string;
}

const users: User[] = [
  {
    value: "johndoe",
    label: "John Doe",
  },
];

export function Combobox() {
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState("");

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="max-w-[101px] justify-between"
        >
          {value ? users.find((user) => user.value === value)?.label : "BookMe"}
          <ChevronDown className="ml-2 h-4 w-4 shrink-0 text-gray-calendar-700" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[100vw] sm:w-[200px] p-0 pb-4 sm:pb-0"
        align="start"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <Command>
          <CommandInput placeholder="Filter" className="focus:ring-0" />
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup className="pb-4 sm:pb-1">
            {users
              ? users.map((user) => (
                  <CommandItem
                    key={user.value}
                    value={user.value}
                    onSelect={(currentValue) => {
                      setValue(currentValue === value ? "" : currentValue);
                      setOpen(false);
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === user.value ? "opacity-100" : "opacity-0",
                      )}
                    />
                    {user.label}
                  </CommandItem>
                ))
              : null}
          </CommandGroup>
        </Command>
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
  );
}
