import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function InputWithLabel() {
  return (
    <div className="grid w-full items-center gap-1.5">
      <Label htmlFor="email" className="font-semibold text-sm">Email</Label>
      <Input type="email" id="email" className="h-[44px] rounded-md border border-gray-300"/>
    </div>
  )
}
