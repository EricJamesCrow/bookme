import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface Props {
  email?: string;
  setEmail?: (email: string) => void;
}

export function InputWithLabel({ email, setEmail }: Props) {
  return (
    <div className="grid w-full items-center gap-1.5">
      <Label htmlFor="email" className="font-semibold text-sm">Email</Label>
      <Input 
      type="email" 
      id="email" 
      value={email} 
      onChange={(e) => setEmail && setEmail(e.target.value)}
      className="h-[44px] rounded-md border transition duration-200 ease-in-out focus:border-blue-600 border-gray-300 focus-visible:ring-transparent"/>
    </div>
  )
}
