import Link from "next/link"

// components
import { InputWithLabel } from '@/components/ui/input-with-label';
import { Button } from "@/components/ui/button"
import { GoogleOAuthButton, MicrosoftOAuthButton } from '@/components/oauth-buttons';

const LoginCredsOrOAuth: React.FC = () => {
    return (
        <div className="w-full max-w-[90%] my-8">
          <InputWithLabel />
          <Button className="w-full h-[48px] rounded-3xl my-5">Continue</Button>
          
          <div className="flex items-center my-3">
            <hr className="flex-grow border-b border-gray-200"></hr>
            <span className="mx-3 text-sm text-gray-900">OR</span>
            <hr className="flex-grow border-b border-gray-200"></hr>
          </div>

          <GoogleOAuthButton>Sign in with Google</GoogleOAuthButton>
          <MicrosoftOAuthButton>Sign in with Microsoft</MicrosoftOAuthButton>

          <div className="flex mt-10 mb-2 gap-1 font-normal text-xs">
            <p className="text-gray-600">Don&apos;t have an account?</p>
            <Link href="/app/signup" className="text-primary hover:text-primary-200">Sign Up</Link>
          </div>

        </div>
    )
}

export default LoginCredsOrOAuth;