"use client";
import { useState } from 'react';
import { type NextPage } from "next";
import Link from 'next/link';

// components
import LanguageSelect from "@/components/language-select";
import { InputWithLabel } from "@/components/ui/input-with-label";
import { Button } from "@/components/ui/button"


// hooks
import { useCheckUser } from '@/hooks/useCheckUser';

const Login: NextPage = () => {
    const [email, setEmail] = useState<string>('');
    const [error, setError] = useState<boolean>(false);
    const { checkUser } = useCheckUser();
  
    const isValidEmail = (email: string) => {
      // Regex pattern for email validation
      const pattern = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i;
      return pattern.test(email);
    };
  
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if(!isValidEmail(email)) {
        setError(true);
        return;
      }
      await checkUser(email);
    };
    return (
        <div className="w-full flex flex-col items-center px-6">
          <div className="mt-20 w-full max-w-[466px] flex items-center justify-center rounded-xl border border-gray-200 bg-white shadow-md">
            <form className="w-full max-w-[90%] my-8" onSubmit={handleSubmit}>
              <InputWithLabel 
              email={email}
              setEmail={setEmail}
              />
              {error && <div className="w-full flex flex-start">
                <p className="mt-2 text-red-500 text-xs">Please enter a valid email address.</p>
              </div>}
              <Button type="submit" className="w-full h-[48px] rounded-3xl my-5 ">Log In</Button>
    
            <div className="flex mt-10 mb-2 gap-1 font-normal text-xs">
              <p className="text-gray-600">Don&apos;t have an account?</p>
              <Link href="/signup" className="text-primary hover:text-primary-200">Sign Up</Link>
            </div>
    
            </form>
          </div>
    
          <LanguageSelect />
    
        </div>
      );
}

export default Login;