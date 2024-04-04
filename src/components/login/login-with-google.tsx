/** @format */

import Image from "next/image";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";

const LoginWithGoogle: React.FC = () => {
  const handleClick = () => {
    signIn("google", { callbackUrl: process.env.NEXTAUTH_URL + "/login" });
  };
  return (
    <div className="flex flex-col my-8 items-center">
      <Button
        onClick={() => handleClick()}
        className="h-[48px] rounded-3xl mt-5"
      >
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
        <Link
          href="/app/signup"
          className="text-primary hover:text-primary-200"
        >
          Sign Up
        </Link>
      </div>
    </div>
  );
};

export default LoginWithGoogle;
