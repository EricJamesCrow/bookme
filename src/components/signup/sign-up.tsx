"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams, useRouter } from 'next/navigation'
import { signIn } from "next-auth/react";

// components
import { InputWithLabel } from '@/components/ui/input-with-label';
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import LanguageSelect from '@/components/language-select';
import { GoogleOAuthButton, MicrosoftOAuthButton } from '@/components/oauth-buttons';

const USER_URL = `${process.env.NEXTAUTH_URL}/api/user`;

const SignupPage: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramsEmail = searchParams.get('email');
  const [email, setEmail] = useState<string>(paramsEmail as string);
  const [password, setPassword] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const pathname = usePathname();
  const basePath = pathname.substring(0, pathname.lastIndexOf('/') + 1);
  const newPath = basePath + "login";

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

  const handleClick = () => {
    if(!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    router.push(`${process.env.NEXTAUTH_URL}/app/signup?email=${email}`)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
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
    }
    setLoading(false);
  }
  

  return (
    <div className="w-full flex flex-col items-center px-6">
      {paramsEmail && <h2 className="text-gray-900 text-lg font-medium mt-6">Sign up with Calendly Clone for free</h2>}
      <div className={`${paramsEmail ? `mt-7` : `mt-20`} w-full max-w-[592px] flex items-center justify-center rounded-xl border border-gray-200 bg-white shadow-md`}>
        {!paramsEmail ? <div className="w-full max-w-[90%] my-8">
          <InputWithLabel
          email={email}
          setEmail={setEmail}
          />
          {error && <div className="w-full flex flex-start">
            <p className="mt-2 text-red-500 text-xs">{error}</p>
          </div>}
          <Button onClick={() => handleClick()} className="w-full h-[48px] rounded-3xl my-5">Get Started</Button>
          
          <div className="flex items-center my-3">
            <hr className="flex-grow border-b border-gray-200"></hr>
            <span className="mx-3 text-sm text-gray-900">OR</span>
            <hr className="flex-grow border-b border-gray-200"></hr>
          </div>

          <GoogleOAuthButton>Sign up with Google</GoogleOAuthButton>
          <MicrosoftOAuthButton>Sign up with Microsoft</MicrosoftOAuthButton>

        <div className="flex mt-10 mb-2 gap-1 font-normal text-xs">
          <p className="text-gray-600">Already have an account?</p>
          <Link href={newPath} className="text-primary hover:text-blue-400">Log in</Link>
        </div>

        </div> : 
        <form onSubmit={handleSubmit} className="w-full max-w-[90%] my-8 flex flex-col gap-5">
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor="email" className="font-semibold text-sm">Enter your email to get started.</Label>
            <Input 
            type="email" 
            id="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)}
            className="h-[44px] rounded-md border transition duration-200 ease-in-out focus:border-blue-600 border-gray-300 focus-visible:ring-transparent"/>
          </div>
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor="email" className="font-semibold text-sm">Enter your full name.</Label>
            <Input 
            type="name" 
            id="name" 
            value={name} 
            onChange={(e) => setName(e.target.value)}
            className="h-[44px] rounded-md border transition duration-200 ease-in-out focus:border-blue-600 border-gray-300 focus-visible:ring-transparent"/>
          </div>
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor="email" className="font-semibold text-sm">Choose a password with at least 8 characters.</Label>
            <Input 
            type="password" 
            id="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)}
            className="h-[44px] rounded-md border transition duration-200 ease-in-out focus:border-blue-600 border-gray-300 focus-visible:ring-transparent"/>
          </div>
          <Progress value={passwordStrength(password)} className={`h-1.5`}/>
          <div className="flex justify-end">
            <Button type="submit" className="rounded-3xl" disabled={loading}>Continue</Button>
          </div>
        </form>
        }
      </div>

      {!paramsEmail ? <LanguageSelect /> : <p className="mt-6 text-gray-500 text-xs font-medium">By creating a Calendly account, you agree to <Link className="text-primary" href="/terms">Calendly Clone&apos;s Terms</Link> and <Link className="text-primary" href="/privacy">Privacy Policy</Link></p>}

    </div>
  );
};

export default SignupPage;
