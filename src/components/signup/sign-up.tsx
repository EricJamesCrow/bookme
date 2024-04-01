/** @format */

"use client";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";

// components
import LanguageSelect from "@/components/language-select";
import SignupWithCreds from "./signup-with-creds";
import SignupCredsOAuth from "./signup-creds-oath";

const SignupPage: React.FC = () => {
  const searchParams = useSearchParams();
  const paramsEmail = searchParams.get("email");

  return (
    <div className="w-full flex flex-col items-center px-6">
      <Image
        src="/book-me-logo.svg"
        alt="Book Me Logo"
        width={70}
        height={30}
        priority={true}
        className="mx-auto mt-8 lg:mt-0"
      />
      {paramsEmail && (
        <h2 className="text-gray-900 text-lg font-medium mt-6">
          Sign up with BookMe for free
        </h2>
      )}
      <div
        className={`mt-9 w-full max-w-[592px] flex items-center justify-center rounded-xl border border-gray-200 bg-white shadow-md`}
      >
        {!paramsEmail ? (
          <SignupCredsOAuth />
        ) : (
          <SignupWithCreds email={paramsEmail} />
        )}
      </div>
      {!paramsEmail ? (
        <LanguageSelect />
      ) : (
        <p className="mt-6 text-gray-500 text-xs font-medium">
          By creating a BookMe account, you agree to{" "}
          <Link className="text-primary" href="/terms">
            BookMe&apos;s Terms
          </Link>{" "}
          and{" "}
          <Link className="text-primary" href="/privacy">
            Privacy Policy
          </Link>
        </p>
      )}
    </div>
  );
};

export default SignupPage;
