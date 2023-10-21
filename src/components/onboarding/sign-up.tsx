"use client";
import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { signIn } from 'next-auth/react';

// components
import { InputWithLabel } from '@/components/ui/input-with-label';
import { Button } from "@/components/ui/button"


const Signup: React.FC = () => {
  const handleClick = () => {
    signIn('google')
  }
  return (
    <div className="w-full">
        <Image 
          src="/calendly-clone-logo.svg"
          alt="Calendly Clone Logo"
          width={150}
          height={150}
          priority={true}
          className='mx-auto mt-8'
        />
      <div className="mt-20 mx-auto max-w-[592px] flex items-center justify-center rounded-xl border border-gray-200 bg-white shadow-md">
        <div className="w-full max-w-[90%] my-8">
          <InputWithLabel />
          <Button className="w-full h-[48px] rounded-3xl my-5 bg-[#2C67F6] hover:bg-blue-500 transition duration-300">Get Started</Button>
          
          {/* "OR" effect */}
          <div className="flex items-center my-3">
            <div className="flex-grow border-b border-gray-200"></div>
            <span className="mx-3 text-sm text-gray-900">OR</span>
            <div className="flex-grow border-b border-gray-200"></div>
          </div>

          <Button onClick={() => handleClick()} className="w-full h-[52px] rounded-3xl mt-5 bg-white hover:bg-gray-100 transition duration-300 text-black font-medium border border-gray-900">
            <div className="flex items-center gap-3">
              <Image
                src="/google-icon.svg"
                alt="Google Icon"
                width={24}
                height={24}
              />
              <div>Sign up with Google</div>
            </div>
          </Button>

          <Button className="w-full h-[52px] rounded-3xl mt-5 bg-white hover:bg-gray-100 transition duration-300 text-black font-medium border border-gray-900">
            <div className="flex items-center gap-3">
              <Image
                src="/microsoft-icon.svg"
                alt="Microsoft Icon"
                width={24}
                height={24}
              />
              <div>Sign up with Microsoft</div>
            </div>
          </Button>

        <div className="flex mt-10 mb-2 gap-1 font-normal text-xs">
          <div className="text-gray-600">Already have an account ?</div>
          <Link href="/login" className="text-[#2C67F6] hover:text-blue-400">Log in</Link>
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

export default Signup;
