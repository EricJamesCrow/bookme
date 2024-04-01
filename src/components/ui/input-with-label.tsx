/** @format */

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  label?: string;
  email?: string;
  setEmail?: (email: string) => void;
  required?: boolean;
}

export function InputWithLabel({
  label = "Email",
  email = "",
  setEmail,
  required = false,
}: Props) {
  return (
    <div className="grid w-full items-center gap-1.5">
      <Label htmlFor="email" className="font-semibold text-sm">
        {label} {required && "*"}
      </Label>
      <Input
        id={label}
        value={email}
        onChange={(e) => setEmail && setEmail(e.target.value)}
        className="h-[44px] rounded-md border transition duration-200 ease-in-out focus:border-primary border-gray-300 focus-visible:ring-transparent"
      />
    </div>
  );
}
