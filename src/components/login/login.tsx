"use client";
import React, { useState } from 'react';;
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation'

// components
import { InputWithLabel } from '@/components/ui/input-with-label';
import { Button } from "@/components/ui/button"

const USER_URL = `${process.env.NEXTAUTH_URL}/api/user`;

const LoginPage: React.FC = () => {
  const router = useRouter();
  const [email, setEmail] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const res = await fetch(USER_URL+`/exists?email=${email}`);
    const { authProvider, email: userEmail } = await res.json();
    if (authProvider) {
      if (authProvider === 'GOOGLE') router.push(`${process.env.NEXTAUTH_URL}/app/login?email=${userEmail}&provider=${authProvider}`)
      else router.push(`${process.env.NEXTAUTH_URL}/app/login?email=${email}`);
    } else {
      router.push(`${process.env.NEXTAUTH_URL}/app/signup?email=${email}`);
    }
  };

  return (
    <div className="w-full flex flex-col items-center px-6">
      <div className="mt-20 w-full max-w-[466px] flex items-center justify-center rounded-xl border border-gray-200 bg-white shadow-md">
        <form className="w-full max-w-[90%] my-8" onSubmit={handleSubmit}>
          <InputWithLabel 
          email={email}
          setEmail={setEmail}
          />
          <Button type="submit" className="w-full h-[48px] rounded-3xl my-5 ">Log In</Button>

        <div className="flex mt-10 mb-2 gap-1 font-normal text-xs">
          <p className="text-gray-600">Don&apos;t have an account?</p>
          <Link href="/signup" className="text-primary hover:text-blue-400">Sign Up</Link>
        </div>

        </form>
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
