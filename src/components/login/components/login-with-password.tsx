import { useState } from "react";
import { signIn } from 'next-auth/react';

// shadcn
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface Props {
    userEmail: string;
}

const LoginWithPassword: React.FC<Props> = ({ userEmail }) => {
    const [password, setPassword] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if(!userEmail || !password) return console.log("Missing email or password.");
        setLoading(true);
        const result = await signIn("credentials", {
            email: userEmail,
            password: password,
            callbackUrl: process.env.NEXTAUTH_URL
          });
        if(result?.error) {
            console.log(result.error);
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
                className="h-[44px] rounded-md border transition duration-200 ease-in-out focus:border-blue-600 border-gray-300 focus-visible:ring-transparent"/>
          </div>
          <div className="w-full mt-4 flex justify-end">
            <Button type="submit" className="rounded-3xl" disabled={loading}>Continue</Button>
          </div>
      </form>
    )
}

export default LoginWithPassword;