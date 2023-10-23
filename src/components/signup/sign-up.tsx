"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation'

// components
import LanguageSelect from '@/components/language-select';
import SignupWithCreds from './components/signup-with-creds';
import SignupCredsOAuth from './components/signup-creds-oath';

const SignupPage: React.FC = () => {
  const searchParams = useSearchParams();
  const paramsEmail = searchParams.get('email');
  const [email, setEmail] = useState<string>(paramsEmail as string);
  
  return (
    <div className="w-full flex flex-col items-center px-6">
      {paramsEmail && <h2 className="text-gray-900 text-lg font-medium mt-6">Sign up with Calendly Clone for free</h2>}
      <div className={`${paramsEmail ? `mt-7` : `mt-20`} w-full max-w-[592px] flex items-center justify-center rounded-xl border border-gray-200 bg-white shadow-md`}>
        {!paramsEmail ? <SignupCredsOAuth email={email} setEmail={setEmail} /> : 
        <SignupWithCreds email={email} setEmail={setEmail} />
        }
      </div>
      {!paramsEmail ? <LanguageSelect /> : <p className="mt-6 text-gray-500 text-xs font-medium">By creating a Calendly account, you agree to <Link className="text-primary" href="/terms">Calendly Clone&apos;s Terms</Link> and <Link className="text-primary" href="/privacy">Privacy Policy</Link></p>}
    </div>
  );
};

export default SignupPage;
