/** @format */

import { ReactNode } from "react";
import Image from "next/image";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
}

export const GoogleOAuthButton: React.FC<Props> = ({ children }) => {
  const handleClick = () => {
    signIn("google", { callbackUrl: process.env.NEXTAUTH_URL + "/login" });
  };

  return (
    <Button
      onClick={() => handleClick()}
      className="w-full h-11 rounded-[100px] bg-gray-calendar-100 hover:bg-[#E0E2E5] transition duration-300 text-gray-calendar-900 font-medium"
    >
      <div className="flex items-center gap-4">
        <Image
          src="/google-icon.svg"
          alt="Google Icon"
          width={20}
          height={20}
        />
        <div>{children}</div>
      </div>
    </Button>
  );
};

export const MicrosoftOAuthButton: React.FC<Props> = ({ children }) => {
  const handleClick = () => {
    signIn("microsoft", { callbackUrl: process.env.NEXTAUTH_URL + "/login" });
  };

  return (
    <Button
      disabled={true}
      onClick={() => handleClick()}
      className="w-full h-11 rounded-[100px] bg-gray-calendar-100 hover:bg-[#E0E2E5] transition duration-300 text-gray-calendar-900 font-medium"
    >
      <div className="flex items-center gap-4">
        <Image
          src="/microsoft-icon.svg"
          alt="Microsoft Icon"
          width={20}
          height={20}
        />
        <div>{children}</div>
      </div>
    </Button>
  );
};
