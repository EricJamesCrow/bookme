"use client";
import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { signIn } from 'next-auth/react';

// components
import { InputWithLabel } from '@/components/ui/input-with-label';
import { Button } from "@/components/ui/button"


const LoginPage: React.FC = () => {
  const handleClick = () => {
    signIn('google', { callbackUrl: 'http://localhost:3000/' })
  }
  return (
    <div className="w-full flex flex-col items-center px-6">
      <div className="mt-20 w-full max-w-[466px] flex items-center justify-center rounded-xl border border-gray-200 bg-white shadow-md">
        <div className="w-full max-w-[90%] my-8">
          <InputWithLabel />
          <Button className="w-full h-[48px] rounded-3xl my-5 bg-[#2C67F6] hover:bg-blue-500 transition duration-300">Log In</Button>

        <div className="flex mt-10 mb-2 gap-1 font-normal text-xs">
          <div className="text-gray-600">Don't have an account ?</div>
          <Link href="/signup" className="text-[#2C67F6] hover:text-blue-400">Sign Up</Link>
        </div>

        </div>
      </div>

      <div className="flex justify-center gap-2 cursor-pointer my-8 hover:text-blue-400">
        <div className="text-[#2C67F6] text-xs font-medium">English</div>
        <Image
          src="/arrow-down.svg"
          alt="United States Flag"
          width={8}
          height={8}
          />
      </div>

    </div>
  );
};

export default LoginPage;
