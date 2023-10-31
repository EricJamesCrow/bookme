"use client";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation"
import Link from 'next/link';

// shadcn
import { InputWithLabel } from '@/components/ui/input-with-label';
import { Button } from "@/components/ui/button"

// components
import { GoogleOAuthButton, MicrosoftOAuthButton } from '@/components/oauth-buttons';

const USER_URL = `${process.env.NEXTAUTH_URL}/api/user`;
interface Props {
    email: string;
    setEmail: (email: string) => void;
}

const SignupCredsOAuth: React.FC<Props> = ({ email, setEmail }) => {
    const router = useRouter();
    const [error, setError] = useState<string>("");
    const pathname = usePathname();
    const basePath = pathname.substring(0, pathname.lastIndexOf('/') + 1);
    const newPath = basePath + "login";

    const isValidEmail = (email: string) => {
        // Regex pattern for email validation
        const pattern = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i;
        return pattern.test(email);
      };
    
    const handleClick = async () => {
        if(!isValidEmail(email)) {
            setError("Please enter a valid email address.");
            return;
        }
        const exists = await fetch(USER_URL+`/exists?email=${email}`);
        const { authProvider } = await exists.json();
        if(authProvider === "MICROSOFT" || authProvider === "GOOGLE" || authProvider === "CREDENTIALS") {
            setError("An account with this email already exists.");
            return;
        }
        router.push(`${process.env.NEXTAUTH_URL}/app/signup?email=${email}`)
    }

    return (
        <div className="w-full max-w-[90%] my-8">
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
            <Link href={newPath} className="text-primary hover:text-primary-200">Log in</Link>
        </div>

        </div>
    )
}

export default SignupCredsOAuth;