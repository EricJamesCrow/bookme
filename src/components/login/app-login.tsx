"use client";
import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react';

// components
import { InputWithLabel } from '@/components/ui/input-with-label';
import { Button } from "@/components/ui/button"

const LoginPage: React.FC = () => {
  let isGoogleUser = false;
  const searchParams = useSearchParams();

  const email = searchParams.get('email');
  const provider = searchParams.get('provider');

  if(provider === 'GOOGLE' && email) {
    isGoogleUser = true;
  }

  const handleClick = () => {
    signIn('google', { callbackUrl: process.env.NEXTAUTH_URL })
  }
  return (
    <div className="w-full flex flex-col items-center px-6">
      {isGoogleUser && <h2 className="text-gray-900 text-lg font-medium mt-6">Welcome back, {email}!</h2>}
      <div className={`${isGoogleUser ? `mt-7` : `mt-20`} w-full max-w-[592px] flex items-center justify-center rounded-xl border border-gray-200 bg-white shadow-md`}>
        {!isGoogleUser ? <div className="w-full max-w-[90%] my-8">
          <InputWithLabel />
          <Button className="w-full h-[48px] rounded-3xl my-5">Get Started</Button>
          
          <div className="flex items-center my-3">
            <hr className="flex-grow border-b border-gray-200"></hr>
            <span className="mx-3 text-sm text-gray-900">OR</span>
            <hr className="flex-grow border-b border-gray-200"></hr>
          </div>

          <Button onClick={() => handleClick()} className="w-full h-[52px] rounded-3xl mt-5 bg-white hover:bg-gray-100 transition duration-300 text-black font-medium border border-gray-900">
            <div className="flex items-center gap-3">
              <Image
                src="/google-icon.svg"
                alt="Google Icon"
                width={24}
                height={24}
              />
              <div>Sign in with Google</div>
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
              <div>Sign in with Microsoft</div>
            </div>
          </Button>

        <div className="flex mt-10 mb-2 gap-1 font-normal text-xs">
          <p className="text-gray-600">Don&apos;t have an account?</p>
          <Link href="/app/signup" className="text-primary hover:text-blue-400">Sign Up</Link>
        </div>

        </div> :
        <div className="flex flex-col my-8 items-center">
          <Button onClick={() => handleClick()} className="h-[48px] rounded-3xl mt-5">
            <div className="flex items-center gap-3">
              <Image
                src="/white-google.svg"
                alt="Google Icon"
                width={20}
                height={20}
              />
              <div className="font-semibold text-xs">Log in with Google</div>
            </div>
          </Button>
          <div className="flex mt-10 mb-2 gap-1 font-normal text-xs">
            <p className="text-gray-600">Don&apos;t have an account?</p>
            <Link href="/app/signup" className="text-primary hover:text-blue-400">Sign Up</Link>
          </div>
        </div>
      }
      </div>

      <button className="flex justify-center items-center gap-2 cursor-pointer my-8 hover:text-blue-400">
        <div className="text-primary text-xs font-medium">English</div>
        <Image
          src="/arrow-down.svg"
          alt="United States Flag"
          width={8}
          height={8}
          />
      </button>

    </div>
  );
};

export default LoginPage;
