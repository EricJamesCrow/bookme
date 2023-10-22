import { ReactNode } from 'react';
import Image from 'next/image';
import { signIn } from 'next-auth/react';
import { Button } from "@/components/ui/button"

interface Props {
    children: ReactNode
}

export const GoogleOAuthButton: React.FC<Props> = ({ children }) => {
    const handleClick = () => {
        signIn('google', { callbackUrl: process.env.NEXTAUTH_URL })
      }

    return (
        <Button onClick={() => handleClick()} className="w-full h-[52px] rounded-3xl mt-5 bg-white hover:bg-gray-100 transition duration-300 text-black font-medium border border-gray-900">
        <div className="flex items-center gap-3">
          <Image
            src="/google-icon.svg"
            alt="Google Icon"
            width={24}
            height={24}
          />
          <div>{children}</div>
        </div>
      </Button>
    )
}

export const MicrosoftOAuthButton: React.FC<Props> = ({ children }) => {
    const handleClick = () => {
        signIn('microsoft', { callbackUrl: process.env.NEXTAUTH_URL })
      }

    return (
        <Button onClick={() => handleClick()} className="w-full h-[52px] rounded-3xl mt-5 bg-white hover:bg-gray-100 transition duration-300 text-black font-medium border border-gray-900">
        <div className="flex items-center gap-3">
          <Image
            src="/microsoft-icon.svg"
            alt="Microsoft Icon"
            width={24}
            height={24}
          />
          <div>{children}</div>
        </div>
      </Button>
    )   
}