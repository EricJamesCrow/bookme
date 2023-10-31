import { useState } from "react";
import { signIn } from 'next-auth/react';
import { useRouter } from "next/navigation"

// shadcn
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface Props {
    email: string;
}

const LoginWithPassword: React.FC<Props> = ({ email }) => {
    const router = useRouter();
    const [password, setPassword] = useState<string>("");
    const [error, setError] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true);
        const result = await signIn("credentials", {
            email: email,
            password: password,
            redirect: false
          });
        if(result?.error) {
           setError(result.error);
        } else {
            router.push("/")
        }
        setLoading(false);
    }
    return (
        <form onSubmit={handleSubmit} className="w-full flex flex-col m-8 mx-10 items-center">
            <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="email" className="font-semibold text-sm">Enter your password.</Label>
                <Input 
                type="password" 
                id="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)}
                className="h-[44px] rounded-md border transition duration-200 ease-in-out focus:border-primary border-calendar-gray-400 focus-visible:ring-transparent"/>
          </div>
          {error && <div className="w-full flex flex-start">
            <p className="mt-2 text-red-500 text-xs">{error}</p>
          </div>}
          <div className="w-full mt-4 flex justify-end">
            <Button type="submit" className="rounded-3xl" disabled={loading}>Continue</Button>
          </div>
      </form>
    )
}

export default LoginWithPassword;