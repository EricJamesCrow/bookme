"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation'

// components
import { InputWithLabel } from '@/components/ui/input-with-label';
import { Button } from "@/components/ui/button"
import LanguageSelect from '@/components/language-select';
import { GoogleOAuthButton, MicrosoftOAuthButton } from '@/components/oauth-buttons';


const SignupPage: React.FC = () => {
  const searchParams = useSearchParams();
  const paramsEmail = searchParams.get('email');
  const [email, setEmail] = useState<string>(paramsEmail as string);
  const pathname = usePathname();
  const basePath = pathname.substring(0, pathname.lastIndexOf('/') + 1);
  const newPath = basePath + "login";

  return (
    <div className="w-full flex flex-col items-center px-6">
      <div className="mt-20 w-full max-w-[592px] flex items-center justify-center rounded-xl border border-gray-200 bg-white shadow-md">
        <div className="w-full max-w-[90%] my-8">
          <InputWithLabel 
          email={email}
          setEmail={setEmail}
          />
          <Button className="w-full h-[48px] rounded-3xl my-5">Get Started</Button>
          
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

        </div>
      </div>

      <LanguageSelect />

    </div>
  );
};

export default SignupPage;
