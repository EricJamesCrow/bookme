"use client";
import React, { useState } from 'react';;
import Link from 'next/link';

// components
import { InputWithLabel } from '@/components/ui/input-with-label';
import { Button } from "@/components/ui/button"
import LanguageSelect from '@/components/language-select';

// hooks
import { useCheckUser } from '@/hooks/useCheckUser';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState<string>('');
  const { checkUser } = useCheckUser();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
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
          <Button type="submit" className="w-full h-[48px] rounded-3xl my-5 ">Log In</Button>

        <div className="flex mt-10 mb-2 gap-1 font-normal text-xs">
          <p className="text-gray-600">Don&apos;t have an account?</p>
          <Link href="/signup" className="text-primary hover:text-blue-400">Sign Up</Link>
        </div>

        </form>
      </div>

      <LanguageSelect />

    </div>
  );
};

export default LoginPage;
