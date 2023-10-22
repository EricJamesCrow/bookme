"use client";
import React from 'react';
import { useSearchParams } from 'next/navigation'

// components
import LanguageSelect from '@/components/language-select';
import LoginWithGoogle from '@/components/login/components/login-with-google';
import LoginWithPassword from './components/login-with-password';
import LoginCredsOrOAuth from './components/login-creds-oath';

const LoginPage: React.FC = () => {
  let isGoogleUser = false;
  const searchParams = useSearchParams();

  const email = searchParams.get('email');
  const provider = searchParams.get('provider');

  if(provider === 'GOOGLE' && email) {
    isGoogleUser = true;
  }

  return (
    <div className="w-full flex flex-col items-center px-6">
      {isGoogleUser && <h2 className="text-gray-900 text-lg font-medium mt-6">Welcome back, {email}!</h2>}
      <div className={`${isGoogleUser ? `mt-7` : `mt-20`} w-full ${!email ? 'max-w-[592px]' : 'max-w-[440px]'} flex items-center justify-center rounded-xl border border-gray-200 bg-white shadow-md`}>
        {isGoogleUser ? 
          <LoginWithGoogle /> : 
          email ? 
          <LoginWithPassword userEmail={email}/> :
          <LoginCredsOrOAuth />
      }
      </div>

      <LanguageSelect />

    </div>
  );
};

export default LoginPage;
