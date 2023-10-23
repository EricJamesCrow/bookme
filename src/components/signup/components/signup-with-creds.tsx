"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";

// shadcn
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

// hooks
import { useCheckUser } from "@/hooks/useCheckUser"

const USER_URL = `${process.env.NEXTAUTH_URL}/api/user`;

interface Props {
    email: string;
    setEmail: (email: string) => void;
}

const SignupWithCreds: React.FC<Props> = ( { email, setEmail } ) => {
    const { checkUser } = useCheckUser();
    const [loading, setLoading] = useState<boolean>(false);
    const [emailError, setEmailError] = useState<string>("");
    const [nameError, setNameError] = useState<string>("");
    const [passwordError, setPasswordError] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [name, setName] = useState<string>("");

    const isValidEmail = (email: string) => {
        // Regex pattern for email validation
        const pattern = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i;
        return pattern.test(email);
      };

    const passwordStrength = (password: string) => {
        let strength = 0;
        if (password.length >= 8) strength += 25;
        if (/[A-Z]/.test(password)) strength += 25;  // checks for uppercase letters
        if (/[a-z]/.test(password)) strength += 25;  // checks for lowercase letters
        if (/[0-9]/.test(password)) strength += 25;  // checks for numbers
      
        return strength;
      };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if(!isValidEmail(email)) {
          setEmailError("Please enter a valid email address.");
          return;
        }
        if(name.length < 1) {
            setNameError("Please enter your name.");
            return;
        }
        if (password.length < 1) {
            setPasswordError("Please enter a password.");
            return;
        } else if(password.length < 8) {
            setPasswordError("Please enter a password with at least 8 characters.");
            return;
        } else if(passwordStrength(password) < 75) {
            setPasswordError("Please enter a stronger password.");
            return;
        }
        setLoading(true);
        const exists = await fetch(USER_URL+`/exists?email=${email}`);
        const { authProvider } = await exists.json();
        if(authProvider) {
            setEmailError("An account with this email already exists.");
            setLoading(false);
            return;
        }
        if(exists) {
            setEmailError("An account with this email already exists.");
            setLoading(false);
            return;
        }
        const res = await fetch(USER_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, name })
        });
        if(res.ok) {
          await signIn("credentials", {
            email: email,
            password: password,
            callbackUrl: process.env.NEXTAUTH_URL
          });
        } else {
            console.log(res)
        }
        setLoading(false);
      }

    return (
        <form onSubmit={handleSubmit} className="w-full max-w-[90%] my-8 flex flex-col gap-5">
            <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="email" className="font-semibold text-sm">Enter your email to get started.</Label>
                <Input 
                id="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)}
                className="h-[44px] rounded-md border transition duration-200 ease-in-out focus:border-blue-600 border-gray-300 focus-visible:ring-transparent"/>
                {emailError && <div className="w-full flex flex-start">
                    <p className=" text-red-500 text-xs">{emailError}</p>
                </div>}
            </div>
            <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="email" className="font-semibold text-sm">Enter your full name.</Label>
                <Input 
                type="name" 
                id="name" 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                className="h-[44px] rounded-md border transition duration-200 ease-in-out focus:border-blue-600 border-gray-300 focus-visible:ring-transparent"/>
                {nameError && <div className="w-full flex flex-start">
                    <p className=" text-red-500 text-xs">{nameError}</p>
                </div>}
            </div>
            <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="email" className="font-semibold text-sm">Choose a password with at least 8 characters.</Label>
                <Input 
                type="password" 
                id="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)}
                className="h-[44px] rounded-md border transition duration-200 ease-in-out focus:border-blue-600 border-gray-300 focus-visible:ring-transparent"/>
                {passwordError && <div className="w-full flex flex-start">
                    <p className=" text-red-500 text-xs">{passwordError}</p>
                </div>}
            </div>
            <Progress value={passwordStrength(password)} className={`h-1.5`}/>
            <div className="flex justify-end">
                <Button type="submit" className="rounded-3xl" disabled={loading}>Continue</Button>
            </div>
      </form>
    )
}

export default SignupWithCreds;